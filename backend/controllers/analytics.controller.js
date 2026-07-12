const prisma = require('../config/db');
const ApiResponse = require('../utils/ApiResponse');

/**
 * GET /api/analytics/dashboard
 * Get comprehensive analytics for the dashboard
 */
const getDashboardAnalytics = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. KPIs
    const [
      availableAssets,
      allocatedAssets,
      maintenanceAssets,
      activeBookings,
      pendingTransfers,
      upcomingReturns,
    ] = await Promise.all([
      prisma.asset.count({ where: { status: 'AVAILABLE' } }),
      prisma.asset.count({ where: { status: 'ALLOCATED' } }),
      prisma.asset.count({ where: { status: 'MAINTENANCE' } }),
      prisma.booking.count({ where: { status: 'UPCOMING' } }),
      prisma.transfer.count({ where: { status: 'PENDING' } }),
      prisma.allocation.count({
        where: {
          isActive: true,
          expectedReturnDate: { not: null, gte: now }
        }
      })
    ]);

    const kpis = {
      availableAssets,
      allocatedAssets,
      maintenanceAssets,
      activeBookings,
      pendingTransfers,
      upcomingReturns
    };

    // 2. Monthly Trends (Asset allocations/returns over the last 6 months)
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const recentLogs = await prisma.activityLog.findMany({
      where: {
        createdAt: { gte: sixMonthsAgo }
      },
      select: { createdAt: true, action: true }
    });
    
    // Group logs by month
    const monthlyTrendsMap = {};
    recentLogs.forEach(log => {
      const monthYear = `${log.createdAt.getFullYear()}-${String(log.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyTrendsMap[monthYear]) {
        monthlyTrendsMap[monthYear] = { month: monthYear, allocations: 0, returns: 0, maintenance: 0 };
      }
      if (log.action === 'ALLOCATED') monthlyTrendsMap[monthYear].allocations++;
      if (log.action === 'RETURNED') monthlyTrendsMap[monthYear].returns++;
      if (log.action === 'MAINTENANCE_RAISED') monthlyTrendsMap[monthYear].maintenance++;
    });

    const monthlyTrends = Object.values(monthlyTrendsMap).sort((a, b) => a.month.localeCompare(b.month));

    // 3. Category Distribution
    const categoryDistribution = await prisma.category.findMany({
      select: {
        name: true,
        _count: { select: { assets: true } }
      }
    });

    // 4. Department Distribution
    const departmentDistribution = await prisma.department.findMany({
      select: {
        name: true,
        _count: { select: { assets: true } }
      }
    });

    // 5. Maintenance Frequency
    const maintenanceFrequencyRaw = await prisma.maintenance.groupBy({
      by: ['assetId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5
    });
    
    const maintenanceFrequency = await Promise.all(maintenanceFrequencyRaw.map(async m => {
      const asset = await prisma.asset.findUnique({ where: { id: m.assetId }, select: { name: true, assetTag: true }});
      return { 
        assetName: asset?.name || 'Unknown', 
        assetTag: asset?.assetTag || 'Unknown', 
        count: m._count.id 
      };
    }));

    // 6. Booking Heatmap Data
    // Group bookings by date
    const recentBookings = await prisma.booking.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { startDate: true }
    });
    
    const heatmapMap = {};
    recentBookings.forEach(b => {
      const dateStr = b.startDate.toISOString().split('T')[0];
      heatmapMap[dateStr] = (heatmapMap[dateStr] || 0) + 1;
    });
    const bookingHeatmapData = Object.entries(heatmapMap).map(([date, count]) => ({ date, count }));

    const analyticsData = {
      kpis,
      monthlyTrends,
      categoryDistribution: categoryDistribution.map(c => ({ name: c.name, count: c._count.assets })),
      departmentDistribution: departmentDistribution.map(d => ({ name: d.name, count: d._count.assets })),
      maintenanceFrequency,
      bookingHeatmapData
    };

    ApiResponse.success(res, analyticsData, 'Dashboard analytics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardAnalytics
};
