const activityLogService = require('../services/activityLog.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/activity-logs
 */
const getAllLogs = async (req, res, next) => {
  try {
    const result = await activityLogService.getAllLogs(req.query);
    ApiResponse.paginated(res, result.logs, result.pagination, 'Activity logs retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/activity-logs/:id
 */
const getLogById = async (req, res, next) => {
  try {
    const log = await activityLogService.getLogById(req.params.id);
    ApiResponse.success(res, log, 'Activity log retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllLogs,
  getLogById,
};
