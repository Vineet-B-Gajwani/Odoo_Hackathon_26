import { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { FileText, FileSpreadsheet, Printer } from 'lucide-react';
import { assetsByDepartmentData, assetDistributionData, maintenanceTrendsData, monthlyAllocationData } from '../../data/mockData';
import Card from '../../components/ui/Card';
import ChartCard from '../../components/ui/ChartCard';
import Button from '../../components/ui/Button';


const COLORS = ['#2563EB', '#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#6366F1'];

export default function Reports() {
  const [dateRange, setDateRange] = useState('last30');
  const [department, setDepartment] = useState('all');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Reports</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Analytics and insights</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={FileText}>PDF</Button>
          <Button variant="outline" size="sm" icon={FileSpreadsheet}>CSV</Button>
          <Button variant="outline" size="sm" icon={Printer}>Print</Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="last7">Last 7 Days</option>
              <option value="last30">Last 30 Days</option>
              <option value="last90">Last 90 Days</option>
              <option value="year">This Year</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">All Departments</option>
              <option value="eng">Engineering</option>
              <option value="sales">Sales</option>
              <option value="marketing">Marketing</option>
              <option value="hr">HR</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">Category</label>
            <select
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">All Categories</option>
              <option value="laptops">Laptops</option>
              <option value="monitors">Monitors</option>
              <option value="furniture">Furniture</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><p className="text-xs text-gray-500 dark:text-slate-400">Total Assets</p><p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-1">463</p><p className="text-xs text-emerald-600 mt-1">↑ 12% from last period</p></Card>
        <Card><p className="text-xs text-gray-500 dark:text-slate-400">Total Value</p><p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-1">$2.4M</p><p className="text-xs text-emerald-600 mt-1">↑ 8% from last period</p></Card>
        <Card><p className="text-xs text-gray-500 dark:text-slate-400">Utilization Rate</p><p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-1">84%</p><p className="text-xs text-emerald-600 mt-1">↑ 3% from last period</p></Card>
        <Card><p className="text-xs text-gray-500 dark:text-slate-400">Maintenance Cost</p><p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-1">$45.2K</p><p className="text-xs text-red-600 mt-1">↓ 5% from last period</p></Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Assets by Department">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={assetsByDepartmentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="assets" fill="#2563EB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Asset Distribution by Category">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={assetDistributionData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={4} dataKey="value">
                {assetDistributionData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-600 dark:text-slate-400 ml-1">{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Maintenance Trends">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={maintenanceTrendsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="reported" stroke="#EF4444" strokeWidth={2} name="Reported" />
              <Line type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} name="Resolved" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Allocations vs Returns">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyAllocationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:opacity-20" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="allocated" fill="#2563EB" radius={[4, 4, 0, 0]} name="Allocated" />
              <Bar dataKey="returned" fill="#10B981" radius={[4, 4, 0, 0]} name="Returned" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
