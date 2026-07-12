const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

/**
 * POST /api/upload
 * Upload a single file. Returns the file path.
 */
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      throw ApiError.badRequest('No file uploaded');
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    ApiResponse.success(
      res,
      {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: fileUrl,
      },
      'File uploaded successfully'
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadFile };
