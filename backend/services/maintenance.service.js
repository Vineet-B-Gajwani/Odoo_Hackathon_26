const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { logActivity } = require('./activityLog.service');
const { PAGINATION, ACTIVITY_ACTIONS, ENTITY_TYPES } = require('../config/constants');

/**
 * Raise a maintenance request.
 * Business Rules:
 *   - Asset must exist and not be RETIRED
 */
const raiseRequest = async (data, raisedById) => {
  const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }
  if (asset.status === 'RETIRED') {
    throw ApiError.conflict('Cannot raise maintenance for a retired asset');
  }

  const maintenance = await prisma.maintenance.create({
    data: {
      assetId: data.assetId,
      raisedById,
      priority: data.priority || 'MEDIUM',
      description: data.description,
      estimatedCost: data.estimatedCost ? parseFloat(data.estimatedCost) : null,
    },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      raisedBy: { select: { id: true, name: true, email: true } },
    },
  });

  await logActivity({
    userId: raisedById,
    action: ACTIVITY_ACTIONS.MAINTENANCE_RAISED,
    entityType: ENTITY_TYPES.MAINTENANCE,
    entityId: maintenance.id,
    description: `Maintenance request raised for asset "${asset.name}"`,
    metadata: { assetId: data.assetId, priority: maintenance.priority },
  });

  return maintenance;
};

/**
 * Approve a maintenance request.
 * Business Rules:
 *   - Must be PENDING
 *   - Uses transaction: update status + change Asset status to MAINTENANCE
 */
const approveRequest = async (maintenanceId, userId) => {
  const maintenance = await prisma.maintenance.findUnique({
    where: { id: maintenanceId },
    include: { asset: { select: { id: true, name: true } } },
  });

  if (!maintenance) {
    throw ApiError.notFound('Maintenance request not found');
  }
  if (maintenance.status !== 'PENDING') {
    throw ApiError.conflict(`Maintenance request is already "${maintenance.status}"`);
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.maintenance.update({
      where: { id: maintenanceId },
      data: {
        status: 'APPROVED',
        approvedById: userId,
      },
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        raisedBy: { select: { id: true, name: true, email: true } },
        approvedBy: { select: { id: true, name: true } },
      },
    });

    // Change asset status to MAINTENANCE
    await tx.asset.update({
      where: { id: maintenance.assetId },
      data: { status: 'MAINTENANCE' },
    });

    // Asset history
    await tx.assetHistory.create({
      data: {
        action: 'Maintenance Approved',
        description: `Asset sent for maintenance`,
        assetId: maintenance.assetId,
        performedBy: userId,
      },
    });

    // Activity log
    await logActivity({
      userId,
      action: ACTIVITY_ACTIONS.MAINTENANCE_APPROVED,
      entityType: ENTITY_TYPES.MAINTENANCE,
      entityId: maintenanceId,
      description: `Maintenance approved for asset "${maintenance.asset.name}"`,
      metadata: { assetId: maintenance.assetId, maintenanceId },
    }, tx);

    // Notify raisedBy
    await tx.notification.create({
      data: {
        userId: maintenance.raisedById,
        type: 'MAINTENANCE',
        title: 'Maintenance Approved',
        message: `Your maintenance request for "${maintenance.asset.name}" has been approved.`,
      }
    });

    return updated;
  });

  return result;
};

/**
 * Reject a maintenance request.
 */
const rejectRequest = async (maintenanceId, data, userId) => {
  const maintenance = await prisma.maintenance.findUnique({ where: { id: maintenanceId } });

  if (!maintenance) {
    throw ApiError.notFound('Maintenance request not found');
  }
  if (maintenance.status !== 'PENDING') {
    throw ApiError.conflict(`Maintenance request is already "${maintenance.status}"`);
  }

  const updated = await prisma.maintenance.update({
    where: { id: maintenanceId },
    data: {
      status: 'REJECTED',
      approvedById: userId,
      resolution: data.reason || null,
    },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      raisedBy: { select: { id: true, name: true, email: true } },
      approvedBy: { select: { id: true, name: true } },
    },
  });

  await logActivity({
    userId,
    action: ACTIVITY_ACTIONS.MAINTENANCE_REJECTED,
    entityType: ENTITY_TYPES.MAINTENANCE,
    entityId: maintenanceId,
    description: `Maintenance rejected for asset "${updated.asset.name}"`,
    metadata: { assetId: maintenance.assetId, maintenanceId },
  });

  // Notify raisedBy
  await prisma.notification.create({
    data: {
      userId: maintenance.raisedById,
      type: 'MAINTENANCE',
      title: 'Maintenance Rejected',
      message: `Your maintenance request for "${updated.asset.name}" was rejected.`,
    }
  });

  return updated;
};

/**
 * Assign a technician to a maintenance request.
 * Must be APPROVED status.
 */
const assignTechnician = async (maintenanceId, data, userId) => {
  const maintenance = await prisma.maintenance.findUnique({
    where: { id: maintenanceId },
    include: { asset: { select: { id: true, name: true } } },
  });

  if (!maintenance) {
    throw ApiError.notFound('Maintenance request not found');
  }
  if (maintenance.status !== 'APPROVED') {
    throw ApiError.conflict(`Maintenance must be approved before assigning a technician (current: "${maintenance.status}")`);
  }

  // Verify technician exists
  const technician = await prisma.user.findUnique({ where: { id: data.technicianId } });
  if (!technician) {
    throw ApiError.notFound('Technician user not found');
  }

  const updated = await prisma.maintenance.update({
    where: { id: maintenanceId },
    data: {
      technicianId: data.technicianId,
      status: 'IN_PROGRESS',
    },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      raisedBy: { select: { id: true, name: true, email: true } },
      approvedBy: { select: { id: true, name: true } },
      technician: { select: { id: true, name: true, email: true } },
    },
  });

  await logActivity({
    userId,
    action: ACTIVITY_ACTIONS.MAINTENANCE_ASSIGNED,
    entityType: ENTITY_TYPES.MAINTENANCE,
    entityId: maintenanceId,
    description: `Technician ${technician.name} assigned to maintenance for "${maintenance.asset.name}"`,
    metadata: { assetId: maintenance.assetId, maintenanceId, technicianId: data.technicianId },
  });

  // Notify Technician
  await prisma.notification.create({
    data: {
      userId: data.technicianId,
      type: 'MAINTENANCE',
      title: 'Maintenance Assigned',
      message: `You have been assigned to maintenance request for "${maintenance.asset.name}".`,
    }
  });

  return updated;
};

/**
 * Resolve a maintenance request.
 * Business Rules:
 *   - Must be IN_PROGRESS or APPROVED
 *   - Uses transaction: update maintenance + change Asset status back to AVAILABLE
 */
const resolveRequest = async (maintenanceId, data, userId) => {
  const maintenance = await prisma.maintenance.findUnique({
    where: { id: maintenanceId },
    include: { asset: { select: { id: true, name: true } } },
  });

  if (!maintenance) {
    throw ApiError.notFound('Maintenance request not found');
  }
  if (!['IN_PROGRESS', 'APPROVED'].includes(maintenance.status)) {
    throw ApiError.conflict(`Maintenance must be in progress or approved to resolve (current: "${maintenance.status}")`);
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.maintenance.update({
      where: { id: maintenanceId },
      data: {
        status: 'RESOLVED',
        resolution: data.resolution || null,
        actualCost: data.actualCost ? parseFloat(data.actualCost) : null,
        resolvedAt: new Date(),
      },
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        raisedBy: { select: { id: true, name: true, email: true } },
        approvedBy: { select: { id: true, name: true } },
        technician: { select: { id: true, name: true, email: true } },
      },
    });

    // Change asset status back to AVAILABLE
    await tx.asset.update({
      where: { id: maintenance.assetId },
      data: { status: 'AVAILABLE' },
    });

    // Asset history
    await tx.assetHistory.create({
      data: {
        action: 'Maintenance Resolved',
        description: `Maintenance completed. ${data.resolution || ''}`.trim(),
        assetId: maintenance.assetId,
        performedBy: userId,
      },
    });

    // Activity log
    await logActivity({
      userId,
      action: ACTIVITY_ACTIONS.MAINTENANCE_RESOLVED,
      entityType: ENTITY_TYPES.MAINTENANCE,
      entityId: maintenanceId,
      description: `Maintenance resolved for asset "${maintenance.asset.name}"`,
      metadata: { assetId: maintenance.assetId, maintenanceId },
    }, tx);

    // Notify raisedBy
    await tx.notification.create({
      data: {
        userId: maintenance.raisedById,
        type: 'MAINTENANCE',
        title: 'Maintenance Resolved',
        message: `Maintenance for "${maintenance.asset.name}" has been resolved.`,
      }
    });

    return updated;
  });

  return result;
};

/**
 * Get all maintenance requests with pagination and filtering.
 */
const getAllRequests = async (query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = {};

  if (query.status) {
    where.status = query.status.toUpperCase();
  }

  if (query.priority) {
    where.priority = query.priority.toUpperCase();
  }

  if (query.assetId) {
    where.assetId = query.assetId;
  }

  if (query.raisedById) {
    where.raisedById = query.raisedById;
  }

  if (query.technicianId) {
    where.technicianId = query.technicianId;
  }

  if (query.search) {
    where.OR = [
      { asset: { name: { contains: query.search, mode: 'insensitive' } } },
      { asset: { assetTag: { contains: query.search, mode: 'insensitive' } } },
      { description: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const orderBy = { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' };

  const [requests, total] = await Promise.all([
    prisma.maintenance.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        raisedBy: { select: { id: true, name: true, email: true } },
        approvedBy: { select: { id: true, name: true } },
        technician: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.maintenance.count({ where }),
  ]);

  return {
    requests,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Get a single maintenance request by ID.
 */
const getRequestById = async (id) => {
  const maintenance = await prisma.maintenance.findUnique({
    where: { id },
    include: {
      asset: { select: { id: true, name: true, assetTag: true, status: true, condition: true } },
      raisedBy: { select: { id: true, name: true, email: true } },
      approvedBy: { select: { id: true, name: true } },
      technician: { select: { id: true, name: true, email: true } },
    },
  });

  if (!maintenance) {
    throw ApiError.notFound('Maintenance request not found');
  }

  return maintenance;
};

/**
 * Get maintenance history for a specific asset.
 */
const getMaintenanceHistory = async (assetId, query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = { assetId };

  const [requests, total] = await Promise.all([
    prisma.maintenance.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        raisedBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
        technician: { select: { id: true, name: true } },
      },
    }),
    prisma.maintenance.count({ where }),
  ]);

  return {
    requests,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = {
  raiseRequest,
  approveRequest,
  rejectRequest,
  assignTechnician,
  resolveRequest,
  getAllRequests,
  getRequestById,
  getMaintenanceHistory,
};
