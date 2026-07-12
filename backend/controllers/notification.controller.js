const prisma = require('../config/db');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/notifications
 */
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    ApiResponse.success(res, notifications, 'Notifications retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/notifications/unread
 */
const getUnreadNotifications = async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id, read: false },
      orderBy: { createdAt: 'desc' }
    });
    ApiResponse.success(res, notifications, 'Unread notifications retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/notifications
 */
const createNotification = async (req, res, next) => {
  try {
    const { userId, type, title, message } = req.body;
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message
      }
    });
    ApiResponse.created(res, notification, 'Notification created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/:id/read
 */
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.updateMany({
      where: { id, userId: req.user.id },
      data: { read: true }
    });
    
    if (notification.count === 0) {
      return ApiResponse.error(res, 'Notification not found or unauthorized', 404);
    }
    
    ApiResponse.success(res, null, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/read-all
 */
const markAllAsRead = async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true }
    });
    
    ApiResponse.success(res, null, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  getUnreadNotifications,
  createNotification,
  markAsRead,
  markAllAsRead
};
