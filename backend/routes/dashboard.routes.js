const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/dashboard/stats
 */
router.get('/stats', authenticate, dashboardController.getStats);

module.exports = router;
