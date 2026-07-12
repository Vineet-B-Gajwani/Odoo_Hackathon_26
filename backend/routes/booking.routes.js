const express = require('express');
const { body, param } = require('express-validator');
const bookingController = require('../controllers/booking.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/bookings/calendar
 * Calendar view — bookings grouped by asset for a date range
 */
router.get('/calendar', bookingController.getCalendar);

/**
 * GET /api/bookings
 * List all bookings (paginated, filterable)
 */
router.get('/', bookingController.getAllBookings);

/**
 * GET /api/bookings/:id
 * Get a single booking by ID
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid booking ID')],
  validate,
  bookingController.getBookingById
);

/**
 * POST /api/bookings/check-conflicts
 * Check for booking conflicts
 */
router.post(
  '/check-conflicts',
  [
    body('assetId')
      .notEmpty().withMessage('Asset ID is required')
      .isMongoId().withMessage('Invalid asset ID'),
    body('startDate')
      .notEmpty().withMessage('Start date is required')
      .isISO8601().withMessage('Start date must be a valid date'),
    body('endDate')
      .notEmpty().withMessage('End date is required')
      .isISO8601().withMessage('End date must be a valid date'),
    body('excludeBookingId')
      .optional({ values: 'falsy' })
      .isMongoId().withMessage('Invalid booking ID'),
  ],
  validate,
  bookingController.checkConflicts
);

/**
 * POST /api/bookings
 * Create a booking
 */
router.post(
  '/',
  [
    body('assetId')
      .notEmpty().withMessage('Asset ID is required')
      .isMongoId().withMessage('Invalid asset ID'),
    body('startDate')
      .notEmpty().withMessage('Start date is required')
      .isISO8601().withMessage('Start date must be a valid date'),
    body('endDate')
      .notEmpty().withMessage('End date is required')
      .isISO8601().withMessage('End date must be a valid date'),
    body('purpose')
      .optional()
      .isString().withMessage('Purpose must be a string'),
    body('notes')
      .optional()
      .isString().withMessage('Notes must be a string'),
  ],
  validate,
  bookingController.createBooking
);

/**
 * POST /api/bookings/:id/cancel
 * Cancel a booking (booker or admin only)
 */
router.post(
  '/:id/cancel',
  [param('id').isMongoId().withMessage('Invalid booking ID')],
  validate,
  bookingController.cancelBooking
);

/**
 * POST /api/bookings/:id/complete
 * Complete a booking
 */
router.post(
  '/:id/complete',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [param('id').isMongoId().withMessage('Invalid booking ID')],
  validate,
  bookingController.completeBooking
);

module.exports = router;
