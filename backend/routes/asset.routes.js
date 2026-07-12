const express = require('express');
const { body, param } = require('express-validator');
const assetController = require('../controllers/asset.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { ROLES, ASSET_STATUSES, ASSET_CONDITIONS } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/assets
 */
router.get('/', assetController.getAllAssets);

/**
 * GET /api/assets/:id
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid asset ID')],
  validate,
  assetController.getAssetById
);

/**
 * POST /api/assets
 */
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  upload.single('image'),
  [
    body('name').trim().notEmpty().withMessage('Asset name is required'),
    body('serialNumber').trim().notEmpty().withMessage('Serial number is required'),
    body('purchaseDate')
      .notEmpty()
      .withMessage('Purchase date is required')
      .isISO8601()
      .withMessage('Purchase date must be a valid date'),
    body('purchaseCost')
      .notEmpty()
      .withMessage('Purchase cost is required')
      .isFloat({ min: 0 })
      .withMessage('Purchase cost must be a positive number'),
    body('categoryId')
      .notEmpty()
      .withMessage('Category is required')
      .isMongoId()
      .withMessage('Invalid category ID'),
    body('condition')
      .optional()
      .isIn(Object.values(ASSET_CONDITIONS))
      .withMessage(`Condition must be one of: ${Object.values(ASSET_CONDITIONS).join(', ')}`),
    body('status')
      .optional()
      .isIn(Object.values(ASSET_STATUSES))
      .withMessage(`Status must be one of: ${Object.values(ASSET_STATUSES).join(', ')}`),
    body('departmentId')
      .optional({ values: 'falsy' })
      .isMongoId()
      .withMessage('Invalid department ID'),
    body('assignedToId')
      .optional({ values: 'falsy' })
      .isMongoId()
      .withMessage('Invalid user ID'),
    body('warranty')
      .optional({ values: 'falsy' })
      .isISO8601()
      .withMessage('Warranty date must be a valid date'),
  ],
  validate,
  assetController.registerAsset
);

/**
 * PUT /api/assets/:id
 */
router.put(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  upload.single('image'),
  [
    param('id').isMongoId().withMessage('Invalid asset ID'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('purchaseCost')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Purchase cost must be a positive number'),
    body('condition')
      .optional()
      .isIn(Object.values(ASSET_CONDITIONS))
      .withMessage(`Condition must be one of: ${Object.values(ASSET_CONDITIONS).join(', ')}`),
    body('status')
      .optional()
      .isIn(Object.values(ASSET_STATUSES))
      .withMessage(`Status must be one of: ${Object.values(ASSET_STATUSES).join(', ')}`),
  ],
  validate,
  assetController.updateAsset
);

/**
 * DELETE /api/assets/:id
 */
router.delete(
  '/:id',
  authorize(ROLES.ADMIN),
  [param('id').isMongoId().withMessage('Invalid asset ID')],
  validate,
  assetController.deleteAsset
);

module.exports = router;
