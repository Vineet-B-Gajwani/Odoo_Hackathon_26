const multer = require('multer');
const path = require('path');
const { UPLOAD } = require('../config/constants');
const ApiError = require('../utils/ApiError');

/**
 * Multer configuration for local file storage.
 * Files are stored in the uploads/ directory with unique timestamped names.
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

/**
 * File filter to only accept allowed image types.
 */
const fileFilter = (req, file, cb) => {
  if (UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new ApiError(400, `Invalid file type. Allowed types: ${UPLOAD.ALLOWED_IMAGE_TYPES.join(', ')}`),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: UPLOAD.MAX_FILE_SIZE,
  },
});

module.exports = upload;
