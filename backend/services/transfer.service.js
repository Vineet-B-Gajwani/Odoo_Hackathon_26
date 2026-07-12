const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { logActivity } = require('./activityLog.service');
const { PAGINATION, ACTIVITY_ACTIONS, ENTITY_TYPES } = require('../config/constants');

/**
 * Create a transfer request.
 * Business Rules:
 *   - Asset must be ALLOCATED and currently assigned to fromUserId
 *   - toUserId must exist
 *   - No duplicate pending transfers for the same asset
 */
const createTransfer = async (data, requestedById) => {
  const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }
  if (asset.status !== 'ALLOCATED') {
    throw ApiError.conflict('Asset must be currently allocated to create a transfer');
  }
  if (asset.assignedToId !== data.fromUserId) {
    throw ApiError.conflict('Asset is not currently assigned to the specified user');
  }

  // Verify toUser exists
  const toUser = await prisma.user.findUnique({ where: { id: data.toUserId } });
  if (!toUser) {
    throw ApiError.notFound('Target user not found');
  }

  if (data.fromUserId === data.toUserId) {
    throw ApiError.badRequest('Cannot transfer an asset to the same user');
  }

  // Check for existing pending transfers for this asset
  const pendingTransfer = await prisma.transfer.findFirst({
    where: { assetId: data.assetId, status: 'PENDING' },
  });
  if (pendingTransfer) {
    throw ApiError.conflict('A pending transfer already exists for this asset');
  }

  const transfer = await prisma.transfer.create({
    data: {
      assetId: data.assetId,
      fromUserId: data.fromUserId,
      toUserId: data.toUserId,
      requestedById,
      reason: data.reason || null,
    },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      fromUser: { select: { id: true, name: true, email: true } },
      toUser: { select: { id: true, name: true, email: true } },
      requestedBy: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId: requestedById,
    action: ACTIVITY_ACTIONS.TRANSFER_CREATED,
    entityType: ENTITY_TYPES.TRANSFER,
    entityId: transfer.id,
    description: `Transfer requested for asset "${asset.name}" from ${transfer.fromUser.name} to ${transfer.toUser.name}`,
    metadata: { assetId: data.assetId, fromUserId: data.fromUserId, toUserId: data.toUserId },
  });

  // Notify fromUser (current owner)
  await prisma.notification.create({
    data: {
      userId: data.fromUserId,
      type: 'TRANSFER',
      title: 'Transfer Requested',
      message: `A transfer for your asset "${asset.name}" to ${transfer.toUser.name} has been requested.`,
    }
  });

  return transfer;
};

/**
 * Approve a transfer request.
 * Business Rules:
 *   - Transfer must be PENDING
 *   - Uses transaction: update transfer, reassign asset, deactivate old allocation, create new allocation
 */
const approveTransfer = async (transferId, approvedById) => {
  const transfer = await prisma.transfer.findUnique({
    where: { id: transferId },
    include: {
      asset: { select: { id: true, name: true } },
      fromUser: { select: { id: true, name: true } },
      toUser: { select: { id: true, name: true } },
    },
  });

  if (!transfer) {
    throw ApiError.notFound('Transfer request not found');
  }
  if (transfer.status !== 'PENDING') {
    throw ApiError.conflict(`Transfer is already "${transfer.status}"`);
  }

  const result = await prisma.$transaction(async (tx) => {
    // Update transfer status
    const updated = await tx.transfer.update({
      where: { id: transferId },
      data: {
        status: 'APPROVED',
        approvedById,
      },
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        fromUser: { select: { id: true, name: true, email: true } },
        toUser: { select: { id: true, name: true, email: true } },
        requestedBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    });

    // Deactivate old allocation
    await tx.allocation.updateMany({
      where: { assetId: transfer.assetId, isActive: true },
      data: {
        isActive: false,
        returnDate: new Date(),
      },
    });

    // Create new allocation for the toUser
    await tx.allocation.create({
      data: {
        assetId: transfer.assetId,
        allocatedToId: transfer.toUserId,
        allocatedById: approvedById,
        conditionNotes: `Transferred from ${transfer.fromUser.name}`,
        isActive: true,
      },
    });

    // Reassign asset
    await tx.asset.update({
      where: { id: transfer.assetId },
      data: { assignedToId: transfer.toUserId },
    });

    // Asset history
    await tx.assetHistory.create({
      data: {
        action: 'Transferred',
        description: `Asset transferred from ${transfer.fromUser.name} to ${transfer.toUser.name}`,
        assetId: transfer.assetId,
        performedBy: approvedById,
      },
    });

    // Activity log
    await logActivity({
      userId: approvedById,
      action: ACTIVITY_ACTIONS.TRANSFER_APPROVED,
      entityType: ENTITY_TYPES.TRANSFER,
      entityId: transferId,
      description: `Transfer approved: "${transfer.asset.name}" from ${transfer.fromUser.name} to ${transfer.toUser.name}`,
      metadata: { assetId: transfer.assetId, transferId },
    }, tx);

    // Notify new owner
    await tx.notification.create({
      data: {
        userId: transfer.toUserId,
        type: 'TRANSFER',
        title: 'Transfer Approved',
        message: `An asset "${transfer.asset.name}" has been transferred to you.`,
      }
    });

    // Notify old owner
    await tx.notification.create({
      data: {
        userId: transfer.fromUserId,
        type: 'TRANSFER',
        title: 'Transfer Approved',
        message: `Your asset "${transfer.asset.name}" has been successfully transferred to ${transfer.toUser.name}.`,
      }
    });

    return updated;
  });

  return result;
};

/**
 * Reject a transfer request.
 */
const rejectTransfer = async (transferId, data, userId) => {
  const transfer = await prisma.transfer.findUnique({ where: { id: transferId } });

  if (!transfer) {
    throw ApiError.notFound('Transfer request not found');
  }
  if (transfer.status !== 'PENDING') {
    throw ApiError.conflict(`Transfer is already "${transfer.status}"`);
  }

  const updated = await prisma.transfer.update({
    where: { id: transferId },
    data: {
      status: 'REJECTED',
      approvedById: userId,
      rejectionReason: data.rejectionReason || null,
    },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      fromUser: { select: { id: true, name: true, email: true } },
      toUser: { select: { id: true, name: true, email: true } },
      requestedBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId,
    action: ACTIVITY_ACTIONS.TRANSFER_REJECTED,
    entityType: ENTITY_TYPES.TRANSFER,
    entityId: transferId,
    description: `Transfer rejected for asset "${updated.asset.name}"`,
    metadata: { assetId: transfer.assetId, transferId },
  });

  // Notify requester
  await prisma.notification.create({
    data: {
      userId: transfer.requestedById,
      type: 'TRANSFER',
      title: 'Transfer Rejected',
      message: `Your transfer request for asset "${updated.asset.name}" was rejected.`,
    }
  });

  return updated;
};

/**
 * Cancel a transfer request.
 * Only the requester or an admin can cancel.
 */
const cancelTransfer = async (transferId, userId, userRole) => {
  const transfer = await prisma.transfer.findUnique({ where: { id: transferId } });

  if (!transfer) {
    throw ApiError.notFound('Transfer request not found');
  }
  if (transfer.status !== 'PENDING') {
    throw ApiError.conflict(`Transfer is already "${transfer.status}"`);
  }

  // Only the requester or ADMIN can cancel
  if (transfer.requestedById !== userId && userRole !== 'ADMIN') {
    throw ApiError.forbidden('Only the requester or an admin can cancel this transfer');
  }

  const updated = await prisma.transfer.update({
    where: { id: transferId },
    data: { status: 'CANCELLED' },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      fromUser: { select: { id: true, name: true, email: true } },
      toUser: { select: { id: true, name: true, email: true } },
      requestedBy: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId,
    action: ACTIVITY_ACTIONS.TRANSFER_CANCELLED,
    entityType: ENTITY_TYPES.TRANSFER,
    entityId: transferId,
    description: `Transfer cancelled for asset "${updated.asset.name}"`,
    metadata: { assetId: transfer.assetId, transferId },
  });

  return updated;
};

/**
 * Get all transfers with pagination and filtering.
 */
const getAllTransfers = async (query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = {};

  if (query.status) {
    where.status = query.status.toUpperCase();
  }

  if (query.assetId) {
    where.assetId = query.assetId;
  }

  if (query.search) {
    where.OR = [
      { asset: { name: { contains: query.search, mode: 'insensitive' } } },
      { asset: { assetTag: { contains: query.search, mode: 'insensitive' } } },
      { fromUser: { name: { contains: query.search, mode: 'insensitive' } } },
      { toUser: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const orderBy = { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' };

  const [transfers, total] = await Promise.all([
    prisma.transfer.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        fromUser: { select: { id: true, name: true, email: true } },
        toUser: { select: { id: true, name: true, email: true } },
        requestedBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.transfer.count({ where }),
  ]);

  return {
    transfers,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Get a single transfer by ID.
 */
const getTransferById = async (id) => {
  const transfer = await prisma.transfer.findUnique({
    where: { id },
    include: {
      asset: { select: { id: true, name: true, assetTag: true, status: true } },
      fromUser: { select: { id: true, name: true, email: true } },
      toUser: { select: { id: true, name: true, email: true } },
      requestedBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } },
    },
  });

  if (!transfer) {
    throw ApiError.notFound('Transfer request not found');
  }

  return transfer;
};

/**
 * Get transfer history for a specific asset.
 */
const getTransferHistory = async (assetId, query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = { assetId };

  const [transfers, total] = await Promise.all([
    prisma.transfer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        fromUser: { select: { id: true, name: true, email: true } },
        toUser: { select: { id: true, name: true, email: true } },
        requestedBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.transfer.count({ where }),
  ]);

  return {
    transfers,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = {
  createTransfer,
  approveTransfer,
  rejectTransfer,
  cancelTransfer,
  getAllTransfers,
  getTransferById,
  getTransferHistory,
};
