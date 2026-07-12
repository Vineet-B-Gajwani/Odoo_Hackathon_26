import { cn } from '../../utils/helpers';
import { TrendingUp, TrendingDown } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

export default function StatCard({ label, value, change, trend, icon, className }) {
  const IconComponent = LucideIcons[icon] || LucideIcons.Box;

  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 shadow-card hover:shadow-elevated transition-shadow duration-200',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{value}</p>
        </div>
        <div className="p-2.5 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
          <IconComponent className="h-5 w-5 text-primary-600 dark:text-primary-400" />
        </div>
      </div>
      {change && (
        <div className="mt-3 flex items-center gap-1.5">
          {trend === 'up' ? (
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          )}
          <span
            className={cn(
              'text-xs font-medium',
              trend === 'up' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            )}
          >
            {change}
          </span>
          <span className="text-xs text-gray-400 dark:text-slate-500">vs last month</span>
        </div>
      )}
    </div>
  );
}
