import { useState } from 'react';
import { Moon, Sun, Globe, Shield, Bell, Palette, Plug, Save } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input, { Select } from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { cn } from '../../utils/helpers';

const tabs = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'integrations', label: 'Integrations', icon: Plug },
];

export default function Settings() {
  const { darkMode, toggleDarkMode } = useTheme();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('general');

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Organization Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Organization Name" defaultValue="AssetFlow Inc." />
                <Input label="Website" defaultValue="https://assetflow.com" />
                <Input label="Email" defaultValue="admin@assetflow.com" />
                <Input label="Phone" defaultValue="+1 (555) 234-5678" />
                <Select label="Timezone" options={[{ value: 'utc', label: 'UTC' }, { value: 'est', label: 'EST' }, { value: 'pst', label: 'PST' }]} />
                <Select label="Currency" options={[{ value: 'usd', label: 'USD ($)' }, { value: 'eur', label: 'EUR (€)' }, { value: 'gbp', label: 'GBP (£)' }]} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button icon={Save} onClick={() => addToast('Settings saved successfully', 'success')}>Save Changes</Button>
            </div>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Security Settings</h3>
            <div className="space-y-4">
              {[
                { label: 'Two-Factor Authentication', desc: 'Add an extra layer of security to your account', enabled: true },
                { label: 'Login Notifications', desc: 'Get notified when someone logs into your account', enabled: true },
                { label: 'Session Timeout', desc: 'Automatically log out after 30 minutes of inactivity', enabled: false },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.label}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                    item.enabled ? 'bg-primary-600' : 'bg-gray-300 dark:bg-slate-600'
                  )}>
                    <span className={cn(
                      'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                      item.enabled ? 'translate-x-6' : 'translate-x-1'
                    )} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Notification Preferences</h3>
            <div className="space-y-4">
              {[
                { label: 'Email Notifications', desc: 'Receive notifications via email', enabled: true },
                { label: 'Asset Alerts', desc: 'Alerts for asset status changes', enabled: true },
                { label: 'Maintenance Reminders', desc: 'Reminders for scheduled maintenance', enabled: true },
                { label: 'Booking Confirmations', desc: 'Confirmations for resource bookings', enabled: false },
                { label: 'Audit Notifications', desc: 'Notifications for audit activities', enabled: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.label}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                    item.enabled ? 'bg-primary-600' : 'bg-gray-300 dark:bg-slate-600'
                  )}>
                    <span className={cn(
                      'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                      item.enabled ? 'translate-x-6' : 'translate-x-1'
                    )} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'appearance':
        return (
          <div className="space-y-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Appearance</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  {darkMode ? <Moon className="h-5 w-5 text-slate-400" /> : <Sun className="h-5 w-5 text-amber-500" />}
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100">Dark Mode</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Switch between light and dark themes</p>
                  </div>
                </div>
                <button
                  onClick={toggleDarkMode}
                  className={cn(
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                    darkMode ? 'bg-primary-600' : 'bg-gray-300'
                  )}
                >
                  <span className={cn(
                    'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                    darkMode ? 'translate-x-6' : 'translate-x-1'
                  )} />
                </button>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-slate-100 mb-3">Theme Preview</p>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => darkMode && toggleDarkMode()}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-colors',
                      !darkMode ? 'border-primary-600' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'
                    )}
                  >
                    <div className="h-20 bg-gray-50 rounded-lg mb-2 flex items-center justify-center">
                      <Sun className="h-6 w-6 text-amber-500" />
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100">Light</p>
                  </button>
                  <button
                    onClick={() => !darkMode && toggleDarkMode()}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-colors',
                      darkMode ? 'border-primary-600' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'
                    )}
                  >
                    <div className="h-20 bg-slate-800 rounded-lg mb-2 flex items-center justify-center">
                      <Moon className="h-6 w-6 text-slate-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100">Dark</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'integrations':
        return (
          <div className="space-y-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Integrations</h3>
            <div className="space-y-4">
              {[
                { name: 'Slack', desc: 'Send notifications to Slack channels', connected: true },
                { name: 'Microsoft Teams', desc: 'Integrate with Microsoft Teams', connected: false },
                { name: 'Jira', desc: 'Sync maintenance tickets with Jira', connected: false },
                { name: 'Google Workspace', desc: 'Import employee data from Google', connected: true },
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-gray-100 dark:bg-slate-700 rounded-xl flex items-center justify-center text-sm font-bold text-gray-500 dark:text-slate-400">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.name}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                  <Button variant={item.connected ? 'outline' : 'primary'} size="sm">
                    {item.connected ? 'Connected' : 'Connect'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Manage your application preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-56 flex-shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-700/50'
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <Card className="flex-1">{renderContent()}</Card>
      </div>
    </div>
  );
}
