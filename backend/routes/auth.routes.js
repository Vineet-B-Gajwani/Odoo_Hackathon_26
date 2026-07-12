const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const oauthController = require('../controllers/oauth.controller');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

/**
 * POST /api/auth/register
 */
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validate,
  authController.register
);

/**
 * POST /api/auth/login
 */
router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email address')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validate,
  authController.login
);

/**
 * GET /api/auth/me
 */
router.get('/me', authenticate, authController.getMe);

/**
 * POST /api/auth/logout
 */
router.post('/logout', authController.logout);

// ─────────────────────────── OAuth Routes ───────────────────────────

router.get('/google', oauthController.googleLogin);
router.get('/google/callback', oauthController.googleCallback);

router.get('/github', oauthController.githubLogin);
router.get('/github/callback', oauthController.githubCallback);

module.exports = router;
