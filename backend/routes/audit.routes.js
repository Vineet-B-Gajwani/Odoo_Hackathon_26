const express = require('express');
const auditController = require('../controllers/audit.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/audits
 * Create a new audit cycle
 */
router.post('/', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), auditController.createAudit);

/**
 * GET /api/audits
 * Get all audits
 */
router.get('/', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), auditController.getAudits);

/**
 * GET /api/audits/:id
 * Get details of a specific audit
 */
router.get('/:id', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), auditController.getAuditDetails);

/**
 * POST /api/audits/:id/verify
 * Verify an asset in an audit cycle
 */
router.post('/:id/verify', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), auditController.verifyAsset);

/**
 * PATCH /api/audits/:id/close
 * Close an audit cycle and generate discrepancy report
 */
router.patch('/:id/close', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), auditController.closeAudit);

module.exports = router;
