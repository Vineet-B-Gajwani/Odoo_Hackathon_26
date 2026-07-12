const express = require('express');
const { body, param } = require('express-validator');
const categoryController = require('../controllers/category.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/categories
 */
router.get('/', categoryController.getAllCategories);

/**
 * GET /api/categories/:id
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid category ID')],
  validate,
  categoryController.getCategoryById
);

/**
 * POST /api/categories
 */
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    body('description').optional().trim(),
    body('icon').optional().trim(),
    body('color')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/)
      .withMessage('Color must be a valid hex color'),
  ],
  validate,
  categoryController.createCategory
);

/**
 * PUT /api/categories/:id
 */
router.put(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [
    param('id').isMongoId().withMessage('Invalid category ID'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('description').optional().trim(),
    body('icon').optional().trim(),
    body('color')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/)
      .withMessage('Color must be a valid hex color'),
  ],
  validate,
  categoryController.updateCategory
);

/**
 * DELETE /api/categories/:id
 */
router.delete(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.ASSET_MANAGER),
  [param('id').isMongoId().withMessage('Invalid category ID')],
  validate,
  categoryController.deleteCategory
);

module.exports = router;
