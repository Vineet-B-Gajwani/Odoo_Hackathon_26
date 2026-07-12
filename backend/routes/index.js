const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const departmentRoutes = require('./department.routes');
const categoryRoutes = require('./category.routes');
const assetRoutes = require('./asset.routes');
const uploadRoutes = require('./upload.routes');
const dashboardRoutes = require('./dashboard.routes');
const allocationRoutes = require('./allocation.routes');
const transferRoutes = require('./transfer.routes');
const bookingRoutes = require('./booking.routes');
const maintenanceRoutes = require('./maintenance.routes');
const activityLogRoutes = require('./activityLog.routes');
const analyticsRoutes = require('./analytics.routes');
const reportRoutes = require('./report.routes');
const notificationRoutes = require('./notification.routes');
const auditRoutes = require('./audit.routes');
const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AssetFlow API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/departments', departmentRoutes);
router.use('/categories', categoryRoutes);
router.use('/assets', assetRoutes);
router.use('/upload', uploadRoutes);
router.use('/dashboard', dashboardRoutes);

// Business Operations
router.use('/allocations', allocationRoutes);
router.use('/transfers', transferRoutes);
router.use('/bookings', bookingRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/activity-logs', activityLogRoutes);

// Analytics & Infrastructure
router.use('/analytics', analyticsRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/audits', auditRoutes);

module.exports = router;
