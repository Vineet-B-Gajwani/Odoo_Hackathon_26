import { cn } from '../../utils/helpers';

export default function LoadingSkeleton({ variant = 'text', className, count = 1 }) {
  const variants = {
    text: 'h-4 rounded-lg',
    title: 'h-6 w-48 rounded-lg',
    avatar: 'h-10 w-10 rounded-full',
    card: 'h-32 rounded-xl',
    table: 'h-12 rounded-lg',
    stat: 'h-24 rounded-xl',
    chart: 'h-64 rounded-xl',
  };

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn('skeleton', variants[variant], className)}
          style={{ width: variant === 'text' ? `${60 + Math.random() * 40}%` : undefined }}
        />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700">
      <div className="bg-gray-50 dark:bg-slate-800/50 px-4 py-3 border-b border-gray-200 dark:border-slate-700">
        <div className="flex gap-4">
          {Array.from({ length: cols }).map((_, i) => (
            <div key={i} className="skeleton h-3 rounded flex-1" />
          ))}
        </div>
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-4 py-3.5 border-b border-gray-100 dark:border-slate-700/50 last:border-0">
          <div className="flex gap-4">
            {Array.from({ length: cols }).map((_, j) => (
              <div key={j} className="skeleton h-4 rounded flex-1" style={{ width: `${50 + Math.random() * 50}%` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
