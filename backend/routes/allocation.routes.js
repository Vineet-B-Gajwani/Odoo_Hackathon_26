const express = require('express');
const { body, param } = require('express-validator');
const allocationController = require('../controllers/allocation.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/allocations
 * List all allocations (paginated, filterable)
 */
router.get('/', allocationController.getAllAllocations);

/**
 * GET /api/allocations/asset/:assetId
 * Get allocation history for a specific asset
 */
router.get(
  '/asset/:assetId',
  [param('assetId').isMongoId().withMessage('Invalid asset ID')],
  validate,
  allocationController.getAllocationsByAsset
);

/**
 * GET /api/allocations/user/:userId
 * Get allocations for a specific user
 */
router.get(
  '/user/:userId',
  [param('userId').isMongoId().withMessage('Invalid user ID')],
  validate,
  allocationController.getAllocationsByUser
);

/**
 * GET /api/allocations/:id
 * Get a single allocation by ID
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid allocation ID')],
  validate,
  allocationController.getAllocationById
);

/**
 * POST /api/allocations
 * Allocate an asset to a user
 */
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    body('assetId')
      .notEmpty().withMessage('Asset ID is required')
      .isMongoId().withMessage('Invalid asset ID'),
    body('allocatedToId')
      .notEmpty().withMessage('Target user ID is required')
      .isMongoId().withMessage('Invalid user ID'),
    body('expectedReturnDate')
      .optional({ values: 'falsy' })
      .isISO8601().withMessage('Expected return date must be a valid date'),
    body('conditionNotes')
      .optional()
      .isString().withMessage('Condition notes must be a string'),
  ],
  validate,
  allocationController.allocateAsset
);

/**
 * POST /api/allocations/:id/return
 * Return an allocated asset
 */
router.post(
  '/:id/return',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    param('id').isMongoId().withMessage('Invalid allocation ID'),
    body('conditionAtReturn')
      .optional()
      .isString().withMessage('Condition at return must be a string'),
    body('conditionNotes')
      .optional()
      .isString().withMessage('Condition notes must be a string'),
  ],
  validate,
  allocationController.returnAsset
);

module.exports = router;
