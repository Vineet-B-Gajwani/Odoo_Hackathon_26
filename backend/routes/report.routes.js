const express = require('express');
const reportController = require('../controllers/report.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/reports/utilization
 * GET /api/reports/department
 * GET /api/reports/maintenance
 * GET /api/reports/booking
 * GET /api/reports/audit
 */
router.get('/utilization', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), reportController.getAssetUtilizationReport);
router.get('/department', authenticate, authorize('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), reportController.getDepartmentSummaryReport);
router.get('/maintenance', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), reportController.getMaintenanceSummaryReport);
router.get('/booking', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), reportController.getBookingSummaryReport);
router.get('/audit', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), reportController.getAuditSummaryReport);

/**
 * GET /api/reports/export/csv
 * GET /api/reports/export/pdf
 */
router.get('/export/csv', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), reportController.exportCsv);
router.get('/export/pdf', authenticate, authorize('ADMIN', 'ASSET_MANAGER'), reportController.exportPdf);

module.exports = router;
