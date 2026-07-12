import { Link } from 'react-router-dom';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Plus, ArrowRight, Clock, Package, UserCheck, Wrench, CalendarClock,
  BookOpen, ArrowLeftRight, MoreHorizontal, Eye
} from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import ChartCard from '../../components/ui/ChartCard';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import {
  dashboardStats, assets, activityTimeline, notifications,
  assetDistributionData, assetsByDepartmentData, maintenanceTrendsData,
  resourceUtilizationData, monthlyAllocationData
} from '../../data/mockData';
import { formatDateTime } from '../../utils/helpers';

const COLORS = ['#2563EB', '#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#6366F1'];

const activityIcons = {
  allocation: <UserCheck className="h-4 w-4" />,
  maintenance: <Wrench className="h-4 w-4" />,
  transfer: <ArrowLeftRight className="h-4 w-4" />,
  booking: <BookOpen className="h-4 w-4" />,
  asset: <Package className="h-4 w-4" />,
  audit: <Eye className="h-4 w-4" />,
  employee: <UserCheck className="h-4 w-4" />,
};

const activityColors = {
  allocation: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  maintenance: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  transfer: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  booking: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  asset: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
  audit: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
  employee: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-elevated px-4 py-3">
        <p className="text-sm font-medium text-gray-900 dark:text-slate-100 mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="text-xs text-gray-500 dark:text-slate-400">
            <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color }} />
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Overview of your asset management system
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={Clock}>
            Last 30 days
          </Button>
          <Link to="/assets/register">
            <Button size="sm" icon={Plus}>
              Register Asset
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Assets by Department">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={assetsByDepartmentData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="assets" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Asset Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={assetDistributionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={4}
                dataKey="value"
              >
                {assetDistributionData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span className="text-xs text-gray-600 dark:text-slate-400 ml-1">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="Maintenance Trends">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={maintenanceTrendsData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="reported" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} name="Reported" />
              <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="Resolved" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Resource Utilization">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={resourceUtilizationData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="utilization" stroke="#2563EB" fill="#2563EB" fillOpacity={0.1} strokeWidth={2} name="Utilization %" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Allocations">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyAllocationData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="allocated" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={14} name="Allocated" />
              <Bar dataKey="returned" fill="#10B981" radius={[4, 4, 0, 0]} barSize={14} name="Returned" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Bottom section: Activity + Notifications + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Timeline */}
        <Card className="lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">Recent Activity</h3>
            <button className="text-xs text-primary-600 hover:text-primary-500 font-medium">View all</button>
          </div>
          <div className="space-y-4">
            {activityTimeline.slice(0, 6).map((item, idx) => (
              <div key={item.id} className="flex gap-3">
                <div className={`p-2 rounded-lg flex-shrink-0 ${activityColors[item.type]}`}>
                  {activityIcons[item.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.action}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{item.description}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                    {formatDateTime(item.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Notifications Panel */}
        <Card className="lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">Notifications</h3>
            <Link to="/notifications" className="text-xs text-primary-600 hover:text-primary-500 font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {notifications.slice(0, 5).map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-xl border transition-colors ${
                  n.read
                    ? 'border-gray-100 dark:border-slate-700/50 bg-white dark:bg-slate-800'
                    : 'border-primary-100 dark:border-primary-900/30 bg-primary-50/50 dark:bg-primary-900/10'
                }`}
              >
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{n.title}</p>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-primary-600 flex-shrink-0 mt-1.5" />}
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-2">{n.message}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Register Asset', path: '/assets/register', icon: Plus, color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' },
              { label: 'Allocate Asset', path: '/allocations', icon: UserCheck, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400' },
              { label: 'Request Transfer', path: '/transfers', icon: ArrowLeftRight, color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' },
              { label: 'Book Resource', path: '/bookings', icon: CalendarClock, color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400' },
              { label: 'Log Maintenance', path: '/maintenance', icon: Wrench, color: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' },
              { label: 'View Reports', path: '/reports', icon: Eye, color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-900/20 dark:text-cyan-400' },
            ].map((action) => (
              <Link
                key={action.label}
                to={action.path}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <action.icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-slate-300">{action.label}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Assets Table */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">Recent Assets</h3>
          <Link to="/assets" className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-500 font-medium">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-700">
                <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Asset</th>
                <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden sm:table-cell">Category</th>
                <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden md:table-cell">Department</th>
                <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden lg:table-cell">Assigned To</th>
                <th className="text-left py-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Status</th>
                <th className="text-right py-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
              {assets.slice(0, 8).map((asset) => (
                <tr key={asset.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-gray-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                        <Package className="h-4 w-4 text-gray-500 dark:text-slate-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-slate-100">{asset.name}</p>
                        <p className="text-xs text-gray-400 dark:text-slate-500">{asset.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-gray-600 dark:text-slate-400 hidden sm:table-cell">{asset.category}</td>
                  <td className="py-3 px-3 text-gray-600 dark:text-slate-400 hidden md:table-cell">{asset.department}</td>
                  <td className="py-3 px-3 hidden lg:table-cell">
                    {asset.assignedTo ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={asset.assignedTo} size="sm" />
                        <span className="text-gray-700 dark:text-slate-300">{asset.assignedTo}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 dark:text-slate-500">—</span>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <Badge status={asset.status}>{asset.status}</Badge>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <Link to={`/assets/${asset.id}`}>
                      <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
