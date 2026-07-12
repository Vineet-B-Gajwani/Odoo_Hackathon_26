const express = require('express');
const analyticsController = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/analytics/dashboard
 */
router.get('/dashboard', authenticate, analyticsController.getDashboardAnalytics);

module.exports = router;
