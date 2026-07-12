import { PackageOpen } from 'lucide-react';
import Button from '../ui/Button';

export default function EmptyState({ title, description, icon: Icon = PackageOpen, action, actionLabel, className }) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 ${className || ''}`}>
      <div className="p-4 bg-gray-100 dark:bg-slate-700 rounded-2xl mb-4">
        <Icon className="h-10 w-10 text-gray-400 dark:text-slate-500" />
      </div>
      <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-sm">{description}</p>
      {action && actionLabel && (
        <Button onClick={action} className="mt-4" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
