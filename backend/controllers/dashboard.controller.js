const dashboardService = require('../services/dashboard.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/dashboard/stats
 * Get dashboard statistics.
 */
const getStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getStats();
    ApiResponse.success(res, stats, 'Dashboard stats retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
