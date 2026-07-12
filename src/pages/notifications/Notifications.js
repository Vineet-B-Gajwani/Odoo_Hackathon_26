import { useState } from 'react';
import { Bell, Check, Package, Wrench, ArrowLeftRight, CalendarDays, ClipboardCheck } from 'lucide-react';
import { notifications as allNotifications } from '../../data/mockData';

import Button from '../../components/ui/Button';
import { cn, formatDateTime } from '../../utils/helpers';



const typeStyles = {
  success: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  warning: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  error: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
};

const categoryIcons = {
  assets: Package,
  maintenance: Wrench,
  transfers: ArrowLeftRight,
  bookings: CalendarDays,
  audits: ClipboardCheck,
};

export default function Notifications() {
  const [notifications, setNotifications] = useState(allNotifications);
  const [filter, setFilter] = useState('all');

  const unreadCount = notifications.filter(n => !n.read).length;
  const filtered = filter === 'all' ? notifications : filter === 'unread' ? notifications.filter(n => !n.read) : notifications.filter(n => n.category === filter);

  const markAllRead = () => setNotifications(notifications.map(n => ({ ...n, read: true })));
  const toggleRead = (id) => setNotifications(notifications.map(n => n.id === id ? { ...n, read: !n.read } : n));

  // Group by time
  const today = filtered.filter(n => n.timestamp.startsWith('2024-08-12'));
  const yesterday = filtered.filter(n => n.timestamp.startsWith('2024-08-11'));
  const older = filtered.filter(n => !n.timestamp.startsWith('2024-08-12') && !n.timestamp.startsWith('2024-08-11'));

  const renderGroup = (title, items) => items.length > 0 && (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-3">{title}</h3>
      <div className="space-y-2">
        {items.map((n) => {
          const Icon = categoryIcons[n.category] || Bell;
          return (
            <div
              key={n.id}
              onClick={() => toggleRead(n.id)}
              className={cn(
                'flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors',
                n.read
                  ? 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50'
                  : 'bg-primary-50/50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-900/30 hover:bg-primary-50 dark:hover:bg-primary-900/20'
              )}
            >
              <div className={cn('p-2 rounded-lg flex-shrink-0', typeStyles[n.type])}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <p className={cn('text-sm font-medium', n.read ? 'text-gray-700 dark:text-slate-300' : 'text-gray-900 dark:text-slate-100')}>{n.title}</p>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-primary-600 flex-shrink-0 mt-2" />}
                </div>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{formatDateTime(n.timestamp)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{unreadCount} unread notifications</p>
        </div>
        <Button variant="outline" size="sm" icon={Check} onClick={markAllRead}>Mark all as read</Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {['all', 'unread', 'assets', 'maintenance', 'transfers', 'bookings', 'audits'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-lg capitalize whitespace-nowrap transition-colors',
              filter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-300'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {renderGroup('Today', today)}
        {renderGroup('Yesterday', yesterday)}
        {renderGroup('Older', older)}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <Bell className="h-10 w-10 text-gray-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-gray-500 dark:text-slate-400">No notifications</p>
        </div>
      )}
    </div>
  );
}
