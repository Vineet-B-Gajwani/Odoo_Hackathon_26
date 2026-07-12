const express = require('express');
const { body, param } = require('express-validator');
const maintenanceController = require('../controllers/maintenance.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES, MAINTENANCE_PRIORITIES } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/maintenance
 * List all maintenance requests (paginated, filterable)
 */
router.get('/', maintenanceController.getAllRequests);

/**
 * GET /api/maintenance/asset/:assetId
 * Get maintenance history for a specific asset
 */
router.get(
  '/asset/:assetId',
  [param('assetId').isMongoId().withMessage('Invalid asset ID')],
  validate,
  maintenanceController.getMaintenanceHistory
);

/**
 * GET /api/maintenance/:id
 * Get a single maintenance request by ID
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid maintenance ID')],
  validate,
  maintenanceController.getRequestById
);

/**
 * POST /api/maintenance
 * Raise a maintenance request
 */
router.post(
  '/',
  [
    body('assetId')
      .notEmpty().withMessage('Asset ID is required')
      .isMongoId().withMessage('Invalid asset ID'),
    body('description')
      .trim().notEmpty().withMessage('Description is required'),
    body('priority')
      .optional()
      .isIn(Object.values(MAINTENANCE_PRIORITIES))
      .withMessage(`Priority must be one of: ${Object.values(MAINTENANCE_PRIORITIES).join(', ')}`),
    body('estimatedCost')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0 }).withMessage('Estimated cost must be a positive number'),
  ],
  validate,
  maintenanceController.raiseRequest
);

/**
 * POST /api/maintenance/:id/approve
 * Approve a maintenance request
 */
router.post(
  '/:id/approve',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [param('id').isMongoId().withMessage('Invalid maintenance ID')],
  validate,
  maintenanceController.approveRequest
);

/**
 * POST /api/maintenance/:id/reject
 * Reject a maintenance request
 */
router.post(
  '/:id/reject',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    param('id').isMongoId().withMessage('Invalid maintenance ID'),
    body('reason')
      .optional()
      .isString().withMessage('Reason must be a string'),
  ],
  validate,
  maintenanceController.rejectRequest
);

/**
 * POST /api/maintenance/:id/assign
 * Assign a technician to a maintenance request
 */
router.post(
  '/:id/assign',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    param('id').isMongoId().withMessage('Invalid maintenance ID'),
    body('technicianId')
      .notEmpty().withMessage('Technician ID is required')
      .isMongoId().withMessage('Invalid user ID'),
  ],
  validate,
  maintenanceController.assignTechnician
);

/**
 * POST /api/maintenance/:id/resolve
 * Resolve a maintenance request
 */
router.post(
  '/:id/resolve',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    param('id').isMongoId().withMessage('Invalid maintenance ID'),
    body('resolution')
      .optional()
      .isString().withMessage('Resolution must be a string'),
    body('actualCost')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0 }).withMessage('Actual cost must be a positive number'),
  ],
  validate,
  maintenanceController.resolveRequest
);

module.exports = router;
