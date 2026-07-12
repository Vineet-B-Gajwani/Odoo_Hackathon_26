const express = require('express');
const { param } = require('express-validator');
const activityLogController = require('../controllers/activityLog.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All routes require authentication + admin/asset_manager role
router.use(authenticate);
router.use(authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER));

/**
 * GET /api/activity-logs
 * List all activity logs (paginated, filterable by userId, action, entityType, entityId, date range)
 */
router.get('/', activityLogController.getAllLogs);

/**
 * GET /api/activity-logs/:id
 * Get a single activity log by ID
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid activity log ID')],
  validate,
  activityLogController.getLogById
);

module.exports = router;
