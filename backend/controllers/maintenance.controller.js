const maintenanceService = require('../services/maintenance.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/maintenance
 */
const raiseRequest = async (req, res, next) => {
  try {
    const maintenance = await maintenanceService.raiseRequest(req.body, req.user.id);
    ApiResponse.created(res, maintenance, 'Maintenance request raised successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/maintenance/:id/approve
 */
const approveRequest = async (req, res, next) => {
  try {
    const maintenance = await maintenanceService.approveRequest(req.params.id, req.user.id);
    ApiResponse.success(res, maintenance, 'Maintenance request approved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/maintenance/:id/reject
 */
const rejectRequest = async (req, res, next) => {
  try {
    const maintenance = await maintenanceService.rejectRequest(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, maintenance, 'Maintenance request rejected');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/maintenance/:id/assign
 */
const assignTechnician = async (req, res, next) => {
  try {
    const maintenance = await maintenanceService.assignTechnician(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, maintenance, 'Technician assigned successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/maintenance/:id/resolve
 */
const resolveRequest = async (req, res, next) => {
  try {
    const maintenance = await maintenanceService.resolveRequest(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, maintenance, 'Maintenance request resolved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/maintenance
 */
const getAllRequests = async (req, res, next) => {
  try {
    const result = await maintenanceService.getAllRequests(req.query);
    ApiResponse.paginated(res, result.requests, result.pagination, 'Maintenance requests retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/maintenance/:id
 */
const getRequestById = async (req, res, next) => {
  try {
    const maintenance = await maintenanceService.getRequestById(req.params.id);
    ApiResponse.success(res, maintenance, 'Maintenance request retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/maintenance/asset/:assetId
 */
const getMaintenanceHistory = async (req, res, next) => {
  try {
    const result = await maintenanceService.getMaintenanceHistory(req.params.assetId, req.query);
    ApiResponse.paginated(res, result.requests, result.pagination, 'Maintenance history retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  raiseRequest,
  approveRequest,
  rejectRequest,
  assignTechnician,
  resolveRequest,
  getAllRequests,
  getRequestById,
  getMaintenanceHistory,
};
