import { cn } from '../../utils/helpers';

export default function Card({ children, className, padding = true, hover = false, ...props }) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-card',
        padding && 'p-6',
        hover && 'hover:shadow-elevated transition-shadow duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div className={cn('flex items-center justify-between mb-4', className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={cn('text-base font-semibold text-gray-900 dark:text-slate-100', className)}>
      {children}
    </h3>
  );
}
