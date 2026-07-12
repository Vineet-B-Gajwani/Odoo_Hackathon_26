import { cn, getStatusColor } from '../../utils/helpers';

export default function Badge({ children, status, variant, className }) {
  const colorClass = status ? getStatusColor(status) : '';
  
  const variantClasses = {
    default: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-300',
    primary: 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        status ? colorClass : variantClasses[variant] || variantClasses.default,
        className
      )}
    >
      {children}
    </span>
  );
}
