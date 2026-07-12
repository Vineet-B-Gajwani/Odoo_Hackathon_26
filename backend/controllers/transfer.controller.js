const transferService = require('../services/transfer.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/transfers
 */
const createTransfer = async (req, res, next) => {
  try {
    const transfer = await transferService.createTransfer(req.body, req.user.id);
    ApiResponse.created(res, transfer, 'Transfer request created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/transfers/:id/approve
 */
const approveTransfer = async (req, res, next) => {
  try {
    const transfer = await transferService.approveTransfer(req.params.id, req.user.id);
    ApiResponse.success(res, transfer, 'Transfer approved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/transfers/:id/reject
 */
const rejectTransfer = async (req, res, next) => {
  try {
    const transfer = await transferService.rejectTransfer(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, transfer, 'Transfer rejected');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/transfers/:id/cancel
 */
const cancelTransfer = async (req, res, next) => {
  try {
    const transfer = await transferService.cancelTransfer(req.params.id, req.user.id, req.user.role);
    ApiResponse.success(res, transfer, 'Transfer cancelled');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/transfers
 */
const getAllTransfers = async (req, res, next) => {
  try {
    const result = await transferService.getAllTransfers(req.query);
    ApiResponse.paginated(res, result.transfers, result.pagination, 'Transfers retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/transfers/:id
 */
const getTransferById = async (req, res, next) => {
  try {
    const transfer = await transferService.getTransferById(req.params.id);
    ApiResponse.success(res, transfer, 'Transfer retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/transfers/asset/:assetId
 */
const getTransferHistory = async (req, res, next) => {
  try {
    const result = await transferService.getTransferHistory(req.params.assetId, req.query);
    ApiResponse.paginated(res, result.transfers, result.pagination, 'Transfer history retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransfer,
  approveTransfer,
  rejectTransfer,
  cancelTransfer,
  getAllTransfers,
  getTransferById,
  getTransferHistory,
};
