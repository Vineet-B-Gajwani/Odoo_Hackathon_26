const express = require('express');
const { body, param } = require('express-validator');
const departmentController = require('../controllers/department.controller');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/departments
 */
router.get('/', departmentController.getAllDepartments);

/**
 * GET /api/departments/:id
 */
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid department ID')],
  validate,
  departmentController.getDepartmentById
);

/**
 * POST /api/departments
 */
router.post(
  '/',
  authorize(ROLES.ADMIN),
  [
    body('name').trim().notEmpty().withMessage('Department name is required'),
    body('budget')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Budget must be a positive number'),
    body('color')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/)
      .withMessage('Color must be a valid hex color (e.g., #2563EB)'),
    body('headId')
      .optional({ values: 'falsy' })
      .isMongoId()
      .withMessage('Invalid head user ID'),
  ],
  validate,
  departmentController.createDepartment
);

/**
 * PUT /api/departments/:id
 */
router.put(
  '/:id',
  authorize(ROLES.ADMIN),
  [
    param('id').isMongoId().withMessage('Invalid department ID'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('budget')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Budget must be a positive number'),
    body('color')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/)
      .withMessage('Color must be a valid hex color'),
  ],
  validate,
  departmentController.updateDepartment
);

/**
 * DELETE /api/departments/:id
 */
router.delete(
  '/:id',
  authorize(ROLES.ADMIN),
  [param('id').isMongoId().withMessage('Invalid department ID')],
  validate,
  departmentController.deleteDepartment
);

/**
 * PATCH /api/departments/:id/head
 */
router.patch(
  '/:id/head',
  authorize(ROLES.ADMIN),
  [
    param('id').isMongoId().withMessage('Invalid department ID'),
    body('userId').isMongoId().withMessage('Valid user ID is required'),
  ],
  validate,
  departmentController.assignHead
);

module.exports = router;
