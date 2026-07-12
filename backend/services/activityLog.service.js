const prisma = require('../config/db');

/**
 * Record an activity log entry.
 * This is a shared utility called by all business operation services.
 *
 * @param {Object} data
 * @param {string} data.userId      - ID of the user performing the action
 * @param {string} data.action      - ActivityAction enum value
 * @param {string} data.entityType  - EntityType enum value
 * @param {string} data.entityId    - ID of the affected entity
 * @param {string} data.description - Human-readable description
 * @param {Object} [data.metadata]  - Optional JSON metadata
 * @param {Object} [tx]             - Optional Prisma transaction client
 */
const logActivity = async (data, tx = null) => {
  const client = tx || prisma;

  return client.activityLog.create({
    data: {
      userId: data.userId,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      description: data.description,
      metadata: data.metadata || null,
    },
  });
};

/**
 * Get all activity logs with pagination and filtering.
 */
const getAllLogs = async (query = {}) => {
  const { PAGINATION } = require('../config/constants');

  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = {};

  if (query.userId) {
    where.userId = query.userId;
  }

  if (query.action) {
    where.action = query.action.toUpperCase();
  }

  if (query.entityType) {
    where.entityType = query.entityType.toUpperCase();
  }

  if (query.entityId) {
    where.entityId = query.entityId;
  }

  // Date range filter
  if (query.startDate || query.endDate) {
    where.createdAt = {};
    if (query.startDate) {
      where.createdAt.gte = new Date(query.startDate);
    }
    if (query.endDate) {
      where.createdAt.lte = new Date(query.endDate);
    }
  }

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    }),
    prisma.activityLog.count({ where }),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single activity log by ID.
 */
const getLogById = async (id) => {
  const ApiError = require('../utils/ApiError');

  const log = await prisma.activityLog.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, role: true } },
    },
  });

  if (!log) {
    throw ApiError.notFound('Activity log not found');
  }

  return log;
};

module.exports = {
  logActivity,
  getAllLogs,
  getLogById,
};
