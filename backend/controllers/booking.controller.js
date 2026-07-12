const bookingService = require('../services/booking.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/bookings
 */
const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.body, req.user.id);
    ApiResponse.created(res, booking, 'Booking created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bookings/:id/cancel
 */
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.cancelBooking(req.params.id, req.user.id, req.user.role);
    ApiResponse.success(res, booking, 'Booking cancelled');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bookings/:id/complete
 */
const completeBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.completeBooking(req.params.id, req.user.id);
    ApiResponse.success(res, booking, 'Booking completed');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings
 */
const getAllBookings = async (req, res, next) => {
  try {
    const result = await bookingService.getAllBookings(req.query);
    ApiResponse.paginated(res, result.bookings, result.pagination, 'Bookings retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/:id
 */
const getBookingById = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(req.params.id);
    ApiResponse.success(res, booking, 'Booking retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/calendar
 */
const getCalendar = async (req, res, next) => {
  try {
    const calendar = await bookingService.getCalendar(req.query);
    ApiResponse.success(res, calendar, 'Calendar retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bookings/check-conflicts
 */
const checkConflicts = async (req, res, next) => {
  try {
    const result = await bookingService.checkConflicts(
      req.body.assetId,
      req.body.startDate,
      req.body.endDate,
      req.body.excludeBookingId || null
    );
    ApiResponse.success(res, result, 'Conflict check completed');
  } catch (error) {
    next(error);
  }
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
