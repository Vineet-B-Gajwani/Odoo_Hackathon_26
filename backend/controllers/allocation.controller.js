const allocationService = require('../services/allocation.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/allocations
 */
const allocateAsset = async (req, res, next) => {
  try {
    const allocation = await allocationService.allocateAsset(req.body, req.user.id);
    ApiResponse.created(res, allocation, 'Asset allocated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/allocations/:id/return
 */
const returnAsset = async (req, res, next) => {
  try {
    const allocation = await allocationService.returnAsset(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, allocation, 'Asset returned successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/allocations
 */
const getAllAllocations = async (req, res, next) => {
  try {
    const result = await allocationService.getAllAllocations(req.query);
    ApiResponse.paginated(res, result.allocations, result.pagination, 'Allocations retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/allocations/:id
 */
const getAllocationById = async (req, res, next) => {
  try {
    const allocation = await allocationService.getAllocationById(req.params.id);
    ApiResponse.success(res, allocation, 'Allocation retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/allocations/asset/:assetId
 */
const getAllocationsByAsset = async (req, res, next) => {
  try {
    const result = await allocationService.getAllocationsByAsset(req.params.assetId, req.query);
    ApiResponse.paginated(res, result.allocations, result.pagination, 'Asset allocations retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/allocations/user/:userId
 */
const getAllocationsByUser = async (req, res, next) => {
  try {
    const result = await allocationService.getAllocationsByUser(req.params.userId, req.query);
    ApiResponse.paginated(res, result.allocations, result.pagination, 'User allocations retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  allocateAsset,
  returnAsset,
  getAllAllocations,
  getAllocationById,
  getAllocationsByAsset,
  getAllocationsByUser,
};
