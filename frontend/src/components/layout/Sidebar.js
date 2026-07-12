import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/helpers';
import { X, Box,
  LayoutDashboard, Package, Building2, Users, Tag, ArrowLeftRight,
  Repeat, CalendarDays, Wrench, ClipboardCheck, BarChart3, Bell,
  Settings, ChevronLeft
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/assets', label: 'Assets', icon: Package },
  { path: '/departments', label: 'Departments', icon: Building2 },
  { path: '/employees', label: 'Employees', icon: Users },
  { path: '/categories', label: 'Categories', icon: Tag },
  { path: '/allocations', label: 'Allocations', icon: ArrowLeftRight },
  { path: '/transfers', label: 'Transfers', icon: Repeat },
  { path: '/bookings', label: 'Bookings', icon: CalendarDays },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench },
  { path: '/audits', label: 'Audits', icon: ClipboardCheck },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 transition-all duration-300 flex flex-col',
          'lg:translate-x-0 lg:z-30',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed ? 'lg:w-[72px]' : 'lg:w-64',
          'w-64'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Box className="h-4.5 w-4.5 text-white" />
            </div>
            {!collapsed && (
              <span className="text-lg font-bold text-gray-900 dark:text-slate-100">
                AssetFlow
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 lg:hidden"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300"
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5 scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  collapsed && 'lg:justify-center lg:px-0',
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-700/50 dark:hover:text-slate-200'
                )
              }
              end={item.path === '/'}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span className="lg:block">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-gray-200 dark:border-slate-700 flex-shrink-0">
            <div className="text-xs text-gray-400 dark:text-slate-500">
              AssetFlow v2.0.0
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
