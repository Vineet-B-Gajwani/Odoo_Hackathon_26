const assetService = require('../services/asset.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/assets
 */
const registerAsset = async (req, res, next) => {
  try {
    // If file uploaded via multer, attach path
    if (req.file) {
      req.body.image = `/uploads/${req.file.filename}`;
    }
    const asset = await assetService.registerAsset(req.body, req.user.id);
    ApiResponse.created(res, asset, 'Asset registered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assets
 */
const getAllAssets = async (req, res, next) => {
  try {
    const result = await assetService.getAllAssets(req.query);
    ApiResponse.paginated(res, result.assets, result.pagination, 'Assets retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assets/:id
 */
const getAssetById = async (req, res, next) => {
  try {
    const asset = await assetService.getAssetById(req.params.id);
    ApiResponse.success(res, asset, 'Asset retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/assets/:id
 */
const updateAsset = async (req, res, next) => {
  try {
    if (req.file) {
      req.body.image = `/uploads/${req.file.filename}`;
    }
    const asset = await assetService.updateAsset(req.params.id, req.body, req.user.id);
    ApiResponse.success(res, asset, 'Asset updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/assets/:id
 */
const deleteAsset = async (req, res, next) => {
  try {
    await assetService.deleteAsset(req.params.id);
    ApiResponse.success(res, null, 'Asset deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerAsset,
  getAllAssets,
  getAssetById,
  updateAsset,
  deleteAsset,
};
