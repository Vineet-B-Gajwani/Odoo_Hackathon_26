import { useForm } from 'react-hook-form';
import { Camera, Save, Shield, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import { useToast } from '../../contexts/ToastContext';
import { formatDate } from '../../utils/helpers';

export default function Profile() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const { register, handleSubmit } = useForm({
    defaultValues: { name: user?.name, email: user?.email, phone: user?.phone, department: user?.department }
  });

  const onSubmit = () => addToast('Profile updated successfully', 'success');

  const activityLog = [
    { action: 'Logged in', time: '10 minutes ago', icon: '🔑' },
    { action: 'Updated asset AST-001', time: '2 hours ago', icon: '📦' },
    { action: 'Approved transfer request', time: '5 hours ago', icon: '✅' },
    { action: 'Created booking for projector', time: '1 day ago', icon: '📅' },
    { action: 'Submitted maintenance request', time: '2 days ago', icon: '🔧' },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">My Profile</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Manage your personal information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile Card */}
        <Card className="text-center">
          <div className="relative inline-block mb-4">
            <Avatar name={user?.name} size="xl" />
            <button className="absolute bottom-0 right-0 p-1.5 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors">
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{user?.name}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{user?.email}</p>
          <Badge status="active" className="mt-2">{user?.role}</Badge>
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700 text-left space-y-3">
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Department</p>
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{user?.department}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Member Since</p>
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{formatDate(user?.joinDate)}</p>
            </div>
          </div>
        </Card>

        {/* Right: Edit Form + Activity */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Personal Information</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="Full Name" {...register('name')} />
                <Input label="Email" type="email" {...register('email')} />
                <Input label="Phone" {...register('phone')} />
                <Input label="Department" {...register('department')} disabled />
              </div>
              <div className="flex justify-end">
                <Button type="submit" icon={Save}>Save Changes</Button>
              </div>
            </form>
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Change Password</h3>
            <div className="space-y-4">
              <Input label="Current Password" type="password" placeholder="Enter current password" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="New Password" type="password" placeholder="Enter new password" helperText="Min 8 characters with numbers" />
                <Input label="Confirm Password" type="password" placeholder="Confirm new password" />
              </div>
              <div className="flex justify-end">
                <Button icon={Shield} onClick={() => addToast('Password updated', 'success')}>Update Password</Button>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {activityLog.map((log, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <span className="text-lg">{log.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900 dark:text-slate-100">{log.action}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
                    <Clock className="h-3 w-3" />
                    {log.time}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
