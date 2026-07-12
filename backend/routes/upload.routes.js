const express = require('express');
const uploadController = require('../controllers/upload.controller');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

/**
 * POST /api/upload
 * Upload a single file (image).
 */
router.post(
  '/',
  authenticate,
  upload.single('file'),
  uploadController.uploadFile
);

module.exports = router;
