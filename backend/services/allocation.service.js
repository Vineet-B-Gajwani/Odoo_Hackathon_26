const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { logActivity } = require('./activityLog.service');
const { PAGINATION, ACTIVITY_ACTIONS, ENTITY_TYPES } = require('../config/constants');

/**
 * Allocate an asset to a user.
 * Business Rules:
 *   - Asset must exist and have status AVAILABLE
 *   - Cannot allocate an already allocated asset
 *   - Uses transaction for atomicity
 */
const allocateAsset = async (data, allocatedById) => {
  const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }
  if (asset.status !== 'AVAILABLE') {
    throw ApiError.conflict(`Asset is currently "${asset.status}" and cannot be allocated`);
  }

  // Verify target user exists
  const targetUser = await prisma.user.findUnique({ where: { id: data.allocatedToId } });
  if (!targetUser) {
    throw ApiError.notFound('Target user not found');
  }

  // Double-check no active allocation exists for this asset
  const existingAllocation = await prisma.allocation.findFirst({
    where: { assetId: data.assetId, isActive: true },
  });
  if (existingAllocation) {
    throw ApiError.conflict('Asset already has an active allocation');
  }

  const result = await prisma.$transaction(async (tx) => {
    // Create allocation record
    const allocation = await tx.allocation.create({
      data: {
        assetId: data.assetId,
        allocatedToId: data.allocatedToId,
        allocatedById,
        expectedReturnDate: data.expectedReturnDate ? new Date(data.expectedReturnDate) : null,
        conditionAtAllocation: asset.condition,
        conditionNotes: data.conditionNotes || null,
        isActive: true,
      },
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        allocatedTo: { select: { id: true, name: true, email: true } },
        allocatedBy: { select: { id: true, name: true } },
      },
    });

    // Update asset status to ALLOCATED and set assignedToId
    await tx.asset.update({
      where: { id: data.assetId },
      data: {
        status: 'ALLOCATED',
        assignedToId: data.allocatedToId,
      },
    });

    // Create asset history entry
    await tx.assetHistory.create({
      data: {
        action: 'Allocated',
        description: `Asset allocated to ${targetUser.name}`,
        assetId: data.assetId,
        performedBy: allocatedById,
      },
    });

    // Log activity
    await logActivity({
      userId: allocatedById,
      action: ACTIVITY_ACTIONS.ALLOCATED,
      entityType: ENTITY_TYPES.ALLOCATION,
      entityId: allocation.id,
      description: `Asset "${asset.name}" allocated to ${targetUser.name}`,
      metadata: { assetId: data.assetId, allocatedToId: data.allocatedToId },
    }, tx);

    // Notify user
    await tx.notification.create({
      data: {
        userId: data.allocatedToId,
        type: 'ALLOCATION',
        title: 'Asset Allocated',
        message: `An asset "${asset.name}" has been allocated to you.`,
      }
    });

    return allocation;
  });

  return result;
};

/**
 * Return an allocated asset.
 * Business Rules:
 *   - Allocation must exist and be active
 *   - Uses transaction: deactivate allocation, set asset back to AVAILABLE
 */
const returnAsset = async (allocationId, data, userId) => {
  const allocation = await prisma.allocation.findUnique({
    where: { id: allocationId },
    include: {
      asset: { select: { id: true, name: true } },
      allocatedTo: { select: { id: true, name: true } },
    },
  });

  if (!allocation) {
    throw ApiError.notFound('Allocation not found');
  }
  if (!allocation.isActive) {
    throw ApiError.conflict('This allocation has already been returned');
  }

  const result = await prisma.$transaction(async (tx) => {
    // Update allocation
    const updated = await tx.allocation.update({
      where: { id: allocationId },
      data: {
        returnDate: new Date(),
        isActive: false,
        conditionAtReturn: data.conditionAtReturn || null,
        conditionNotes: data.conditionNotes || allocation.conditionNotes,
      },
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        allocatedTo: { select: { id: true, name: true, email: true } },
        allocatedBy: { select: { id: true, name: true } },
      },
    });

    // Update asset status back to AVAILABLE
    await tx.asset.update({
      where: { id: allocation.assetId },
      data: {
        status: 'AVAILABLE',
        assignedToId: null,
      },
    });

    // Create asset history entry
    await tx.assetHistory.create({
      data: {
        action: 'Returned',
        description: `Asset returned by ${allocation.allocatedTo.name}`,
        assetId: allocation.assetId,
        performedBy: userId,
      },
    });

    // Log activity
    await logActivity({
      userId,
      action: ACTIVITY_ACTIONS.RETURNED,
      entityType: ENTITY_TYPES.ALLOCATION,
      entityId: allocationId,
      description: `Asset "${allocation.asset.name}" returned by ${allocation.allocatedTo.name}`,
      metadata: { assetId: allocation.assetId, allocationId },
    }, tx);

    // Notify original assignee
    await tx.notification.create({
      data: {
        userId: allocation.allocatedToId,
        type: 'ALLOCATION',
        title: 'Asset Returned',
        message: `Your return of asset "${allocation.asset.name}" has been processed successfully.`,
      }
    });

    return updated;
  });

  return result;
};

/**
 * Get all allocations with pagination and filtering.
 */
const getAllAllocations = async (query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = {};

  if (query.isActive !== undefined) {
    where.isActive = query.isActive === 'true';
  }

  if (query.assetId) {
    where.assetId = query.assetId;
  }

  if (query.allocatedToId) {
    where.allocatedToId = query.allocatedToId;
  }

  if (query.search) {
    where.OR = [
      { asset: { name: { contains: query.search, mode: 'insensitive' } } },
      { asset: { assetTag: { contains: query.search, mode: 'insensitive' } } },
      { allocatedTo: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const orderBy = { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' };

  const [allocations, total] = await Promise.all([
    prisma.allocation.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        asset: { select: { id: true, name: true, assetTag: true, status: true } },
        allocatedTo: { select: { id: true, name: true, email: true } },
        allocatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.allocation.count({ where }),
  ]);

  return {
    allocations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single allocation by ID.
 */
const getAllocationById = async (id) => {
  const allocation = await prisma.allocation.findUnique({
    where: { id },
    include: {
      asset: { select: { id: true, name: true, assetTag: true, status: true, condition: true } },
      allocatedTo: { select: { id: true, name: true, email: true } },
      allocatedBy: { select: { id: true, name: true } },
    },
  });

  if (!allocation) {
    throw ApiError.notFound('Allocation not found');
  }

  return allocation;
};

/**
 * Get allocation history for a specific asset.
 */
const getAllocationsByAsset = async (assetId, query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = { assetId };

  const [allocations, total] = await Promise.all([
    prisma.allocation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        allocatedTo: { select: { id: true, name: true, email: true } },
        allocatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.allocation.count({ where }),
  ]);

  return {
    allocations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Get all allocations for a specific user.
 */
const getAllocationsByUser = async (userId, query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = { allocatedToId: userId };
  if (query.isActive !== undefined) {
    where.isActive = query.isActive === 'true';
  }

  const [allocations, total] = await Promise.all([
    prisma.allocation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        asset: { select: { id: true, name: true, assetTag: true, status: true } },
        allocatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.allocation.count({ where }),
  ]);

  return {
    allocations,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = {
  allocateAsset,
  returnAsset,
  getAllAllocations,
  getAllocationById,
  getAllocationsByAsset,
  getAllocationsByUser,
};
