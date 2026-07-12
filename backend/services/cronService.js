const cron = require('node-cron');
const prisma = require('../config/db');

const initCronJobs = () => {
  // 1. Overdue Return Checker
  // Runs every day at 00:00 (Midnight)
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cron] Running Overdue Return Checker...');
    try {
      const now = new Date();
      const overdueAllocations = await prisma.allocation.findMany({
        where: {
          isActive: true,
          expectedReturnDate: { lt: now }
        }
      });

      for (const allocation of overdueAllocations) {
        await prisma.notification.create({
          data: {
            userId: allocation.allocatedToId,
            type: 'OVERDUE_RETURN',
            title: 'Asset Return Overdue',
            message: `Please return asset (ID: ${allocation.assetId}) immediately.`
          }
        });
      }
    } catch (error) {
      console.error('[Cron] Error in Overdue Return Checker:', error);
    }
  });

  // 2. Upcoming Booking Reminder
  // Runs every day at 08:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('[Cron] Running Upcoming Booking Reminder...');
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const startOfTomorrow = new Date(tomorrow.setHours(0,0,0,0));
      const endOfTomorrow = new Date(tomorrow.setHours(23,59,59,999));

      const upcomingBookings = await prisma.booking.findMany({
        where: {
          status: 'UPCOMING',
          startDate: {
            gte: startOfTomorrow,
            lte: endOfTomorrow
          }
        }
      });

      for (const booking of upcomingBookings) {
        await prisma.notification.create({
          data: {
            userId: booking.bookedById,
            type: 'BOOKING',
            title: 'Upcoming Asset Booking',
            message: `You have an upcoming booking starting tomorrow for asset ID: ${booking.assetId}.`
          }
        });
      }
    } catch (error) {
      console.error('[Cron] Error in Upcoming Booking Reminder:', error);
    }
  });

  // 3. Maintenance Reminder
  // Runs every day at 09:00 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('[Cron] Running Maintenance Reminder...');
    try {
      const pendingMaintenance = await prisma.maintenance.findMany({
        where: { status: 'PENDING' }
      });

      for (const maint of pendingMaintenance) {
        // Find admins/managers to notify
        const managers = await prisma.user.findMany({
          where: { role: { in: ['ADMIN', 'ASSET_MANAGER'] }, status: 'ACTIVE' }
        });

        for (const manager of managers) {
          await prisma.notification.create({
            data: {
              userId: manager.id,
              type: 'MAINTENANCE',
              title: 'Pending Maintenance Request',
              message: `Maintenance request pending for asset ID: ${maint.assetId}.`
            }
          });
        }
      }
    } catch (error) {
      console.error('[Cron] Error in Maintenance Reminder:', error);
    }
  });
  
  console.log('[Cron] Scheduled Jobs Initialized.');
};

module.exports = initCronJobs;
