const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { logActivity } = require('./activityLog.service');
const { PAGINATION, ACTIVITY_ACTIONS, ENTITY_TYPES } = require('../config/constants');

/**
 * Check for overlapping bookings for a given asset and date range.
 * Returns conflicting bookings (status UPCOMING only).
 */
const findConflicts = async (assetId, startDate, endDate, excludeBookingId = null) => {
  const where = {
    assetId,
    status: 'UPCOMING',
    AND: [
      { startDate: { lt: new Date(endDate) } },
      { endDate: { gt: new Date(startDate) } },
    ],
  };

  if (excludeBookingId) {
    where.id = { not: excludeBookingId };
  }

  return prisma.booking.findMany({
    where,
    include: {
      bookedBy: { select: { id: true, name: true } },
    },
  });
};

/**
 * Create a booking.
 * Business Rules:
 *   - Asset must exist
 *   - No overlapping UPCOMING bookings for the same asset
 *   - startDate must be before endDate
 */
const createBooking = async (data, bookedById) => {
  const asset = await prisma.asset.findUnique({ where: { id: data.assetId } });
  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }

  const unavailableStatuses = ['LOST', 'RETIRED', 'DISPOSED'];
  if (unavailableStatuses.includes(asset.status)) {
    throw ApiError.badRequest(`Cannot book asset. Current status is ${asset.status}`);
  }

  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);

  if (startDate >= endDate) {
    throw ApiError.badRequest('Start date must be before end date');
  }

  // Check for conflicts
  const conflicts = await findConflicts(data.assetId, startDate, endDate);
  if (conflicts.length > 0) {
    throw ApiError.conflict('Booking conflicts with existing bookings');
  }

  const booking = await prisma.booking.create({
    data: {
      assetId: data.assetId,
      bookedById,
      startDate,
      endDate,
      purpose: data.purpose || null,
      notes: data.notes || null,
      status: 'UPCOMING',
    },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      bookedBy: { select: { id: true, name: true, email: true } },
    },
  });

  await logActivity({
    userId: bookedById,
    action: ACTIVITY_ACTIONS.BOOKING_CREATED,
    entityType: ENTITY_TYPES.BOOKING,
    entityId: booking.id,
    description: `Booking created for asset "${asset.name}"`,
    metadata: { assetId: data.assetId, startDate: data.startDate, endDate: data.endDate },
  });

  // Notify Booked By user
  await prisma.notification.create({
    data: {
      userId: bookedById,
      type: 'BOOKING',
      title: 'Booking Confirmed',
      message: `Your booking for "${asset.name}" has been confirmed for ${startDate.toLocaleDateString()}.`,
    }
  });

  // Optionally notify Asset Manager or Department Head here if required.

  return booking;
};

/**
 * Cancel a booking.
 * Only the booker or an admin can cancel. Must be UPCOMING.
 */
const cancelBooking = async (bookingId, userId, userRole) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { asset: { select: { id: true, name: true } } },
  });

  if (!booking) {
    throw ApiError.notFound('Booking not found');
  }
  if (booking.status !== 'UPCOMING') {
    throw ApiError.conflict(`Booking is already "${booking.status}"`);
  }
  if (booking.bookedById !== userId && userRole !== 'ADMIN') {
    throw ApiError.forbidden('Only the booker or an admin can cancel this booking');
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'CANCELLED' },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      bookedBy: { select: { id: true, name: true, email: true } },
    },
  });

  await logActivity({
    userId,
    action: ACTIVITY_ACTIONS.BOOKING_CANCELLED,
    entityType: ENTITY_TYPES.BOOKING,
    entityId: bookingId,
    description: `Booking cancelled for asset "${booking.asset.name}"`,
    metadata: { assetId: booking.assetId, bookingId },
  });

  return updated;
};

/**
 * Complete a booking.
 */
const completeBooking = async (bookingId, userId) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { asset: { select: { id: true, name: true } } },
  });

  if (!booking) {
    throw ApiError.notFound('Booking not found');
  }
  if (booking.status !== 'UPCOMING') {
    throw ApiError.conflict(`Booking is already "${booking.status}"`);
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'COMPLETED' },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      bookedBy: { select: { id: true, name: true, email: true } },
    },
  });

  await logActivity({
    userId,
    action: ACTIVITY_ACTIONS.BOOKING_COMPLETED,
    entityType: ENTITY_TYPES.BOOKING,
    entityId: bookingId,
    description: `Booking completed for asset "${booking.asset.name}"`,
    metadata: { assetId: booking.assetId, bookingId },
  });

  return updated;
};

/**
 * Get all bookings with pagination and filtering.
 */
const getAllBookings = async (query = {}) => {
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

  if (query.bookedById) {
    where.bookedById = query.bookedById;
  }

  if (query.search) {
    where.OR = [
      { asset: { name: { contains: query.search, mode: 'insensitive' } } },
      { asset: { assetTag: { contains: query.search, mode: 'insensitive' } } },
      { bookedBy: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  // Date range filter for bookings falling within a range
  if (query.startDate || query.endDate) {
    where.AND = where.AND || [];
    if (query.startDate) {
      where.AND.push({ endDate: { gte: new Date(query.startDate) } });
    }
    if (query.endDate) {
      where.AND.push({ startDate: { lte: new Date(query.endDate) } });
    }
  }

  const orderBy = { [query.sortBy || 'startDate']: query.sortOrder || 'asc' };

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        asset: { select: { id: true, name: true, assetTag: true } },
        bookedBy: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    bookings,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Get a single booking by ID.
 */
const getBookingById = async (id) => {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      asset: { select: { id: true, name: true, assetTag: true, status: true } },
      bookedBy: { select: { id: true, name: true, email: true } },
    },
  });

  if (!booking) {
    throw ApiError.notFound('Booking not found');
  }

  return booking;
};

/**
 * Calendar API — returns bookings for a date range, grouped by asset.
 */
const getCalendar = async (query = {}) => {
  const startDate = query.startDate ? new Date(query.startDate) : new Date();
  const endDate = query.endDate
    ? new Date(query.endDate)
    : new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000); // Default 30 days

  const bookings = await prisma.booking.findMany({
    where: {
      status: { in: ['UPCOMING', 'COMPLETED'] },
      AND: [
        { startDate: { lt: endDate } },
        { endDate: { gt: startDate } },
      ],
    },
    orderBy: { startDate: 'asc' },
    include: {
      asset: { select: { id: true, name: true, assetTag: true } },
      bookedBy: { select: { id: true, name: true } },
    },
  });

  // Group by asset
  const calendar = {};
  for (const booking of bookings) {
    const assetId = booking.assetId;
    if (!calendar[assetId]) {
      calendar[assetId] = {
        asset: booking.asset,
        bookings: [],
      };
    }
    calendar[assetId].bookings.push({
      id: booking.id,
      startDate: booking.startDate,
      endDate: booking.endDate,
      purpose: booking.purpose,
      status: booking.status,
      bookedBy: booking.bookedBy,
    });
  }

  return Object.values(calendar);
};

/**
 * Check for conflicts — utility endpoint.
 * Returns whether a conflict exists and the conflicting bookings.
 */
const checkConflicts = async (assetId, startDate, endDate, excludeBookingId = null) => {
  const conflicts = await findConflicts(assetId, startDate, endDate, excludeBookingId);

  return {
    hasConflict: conflicts.length > 0,
    conflictCount: conflicts.length,
    conflicts: conflicts.map((b) => ({
      id: b.id,
      startDate: b.startDate,
      endDate: b.endDate,
      bookedBy: b.bookedBy,
    })),
  };
};

module.exports = {
  createBooking,
  cancelBooking,
  completeBooking,
  getAllBookings,
  getBookingById,
  getCalendar,
  checkConflicts,
};
