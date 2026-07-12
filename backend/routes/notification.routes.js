const express = require('express');
const notificationController = require('../controllers/notification.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/notifications
 * Get all notifications for the authenticated user
 */
router.get('/', authenticate, notificationController.getNotifications);

/**
 * GET /api/notifications/unread
 * Get unread notifications for the authenticated user
 */
router.get('/unread', authenticate, notificationController.getUnreadNotifications);

/**
 * POST /api/notifications
 * Create a new notification (system internal use or admin)
 */
router.post('/', authenticate, notificationController.createNotification);

/**
 * PATCH /api/notifications/:id/read
 * Mark a specific notification as read
 */
router.patch('/:id/read', authenticate, notificationController.markAsRead);

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications as read for the user
 */
router.patch('/read-all', authenticate, notificationController.markAllAsRead);

module.exports = router;
