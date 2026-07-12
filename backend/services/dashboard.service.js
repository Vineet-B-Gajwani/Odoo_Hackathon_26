const prisma = require('../config/db');

/**
 * Get dashboard statistics computed from real data.
 */
const getStats = async () => {
  const [
    totalAssets,
    availableAssets,
    allocatedAssets,
    maintenanceAssets,
    retiredAssets,
    totalUsers,
    totalDepartments,
    totalCategories,
  ] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.count({ where: { status: 'AVAILABLE' } }),
    prisma.asset.count({ where: { status: 'ALLOCATED' } }),
    prisma.asset.count({ where: { status: 'MAINTENANCE' } }),
    prisma.asset.count({ where: { status: 'RETIRED' } }),
    prisma.user.count({ where: { status: 'ACTIVE' } }),
    prisma.department.count({ where: { status: 'ACTIVE' } }),
    prisma.category.count(),
  ]);

  // Asset distribution by category
  const assetsByCategory = await prisma.category.findMany({
    select: {
      name: true,
      color: true,
      _count: { select: { assets: true } },
    },
    orderBy: { name: 'asc' },
  });

  const assetDistributionData = assetsByCategory.map((cat) => ({
    name: cat.name,
    value: cat._count.assets,
    color: cat.color,
  }));

  // Assets by department
  const departments = await prisma.department.findMany({
    select: {
      name: true,
      _count: { select: { assets: true } },
    },
    orderBy: { name: 'asc' },
  });

  const assetsByDepartmentData = departments.map((dept) => ({
    department: dept.name,
    assets: dept._count.assets,
  }));

  // Recent activity (from asset history)
  const recentActivity = await prisma.assetHistory.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true } },
      asset: { select: { name: true, assetTag: true } },
    },
  });

  const activityTimeline = recentActivity.map((entry) => ({
    id: entry.id,
    action: entry.action,
    description: entry.description || `${entry.action} - ${entry.asset?.name || 'Unknown'}`,
    user: entry.user?.name || 'System',
    timestamp: entry.createdAt,
    type: entry.action.toLowerCase().includes('alloc')
      ? 'allocation'
      : entry.action.toLowerCase().includes('maint')
      ? 'maintenance'
      : entry.action.toLowerCase().includes('register')
      ? 'asset'
      : 'update',
  }));

  return {
    stats: [
      { label: 'Total Assets', value: totalAssets, icon: 'Package' },
      { label: 'Assets Available', value: availableAssets, icon: 'Package' },
      { label: 'Assets Allocated', value: allocatedAssets, icon: 'UserCheck' },
      { label: 'Under Maintenance', value: maintenanceAssets, icon: 'Wrench' },
      { label: 'Total Employees', value: totalUsers, icon: 'Users' },
      { label: 'Departments', value: totalDepartments, icon: 'Building2' },
    ],
    assetDistributionData,
    assetsByDepartmentData,
    activityTimeline,
    totalAssets,
    totalUsers,
    totalDepartments,
    totalCategories,
  };
};

module.exports = { getStats };
