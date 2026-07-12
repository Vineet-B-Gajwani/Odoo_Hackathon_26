const express = require('express');
const { body, param } = require('express-validator');
const transferController = require('../controllers/transfer.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/transfers
 * List all transfers (paginated, filterable)
 */
router.get('/', transferController.getAllTransfers);

/**
 * GET /api/transfers/asset/:assetId
 * Get transfer history for a specific asset
 */
router.get(
  '/asset/:assetId',
  [param('assetId').isMongoId().withMessage('Invalid asset ID')],
  validate,
  transferController.getTransferHistory
);

/**
 * GET /api/transfers/:id
 * Get a single transfer by ID
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid transfer ID')],
  validate,
  transferController.getTransferById
);

/**
 * POST /api/transfers
 * Create a transfer request
 */
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER, ROLES.DEPARTMENT_HEAD),
  [
    body('assetId')
      .notEmpty().withMessage('Asset ID is required')
      .isMongoId().withMessage('Invalid asset ID'),
    body('fromUserId')
      .notEmpty().withMessage('From user ID is required')
      .isMongoId().withMessage('Invalid user ID'),
    body('toUserId')
      .notEmpty().withMessage('To user ID is required')
      .isMongoId().withMessage('Invalid user ID'),
    body('reason')
      .optional()
      .isString().withMessage('Reason must be a string'),
  ],
  validate,
  transferController.createTransfer
);

/**
 * POST /api/transfers/:id/approve
 * Approve a transfer request
 */
router.post(
  '/:id/approve',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [param('id').isMongoId().withMessage('Invalid transfer ID')],
  validate,
  transferController.approveTransfer
);

/**
 * POST /api/transfers/:id/reject
 * Reject a transfer request
 */
router.post(
  '/:id/reject',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    param('id').isMongoId().withMessage('Invalid transfer ID'),
    body('rejectionReason')
      .optional()
      .isString().withMessage('Rejection reason must be a string'),
  ],
  validate,
  transferController.rejectTransfer
);

/**
 * POST /api/transfers/:id/cancel
 * Cancel a transfer request (requester or admin only)
 */
router.post(
  '/:id/cancel',
  [param('id').isMongoId().withMessage('Invalid transfer ID')],
  validate,
  transferController.cancelTransfer
);

module.exports = router;
