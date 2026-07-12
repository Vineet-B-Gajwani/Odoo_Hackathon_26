import { useState } from 'react';
import { Plus, ClipboardCheck } from 'lucide-react';
import { audits } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input, { Select } from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, cn } from '../../utils/helpers';

export default function Audits() {
  const { addToast } = useToast();
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Audits</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{audits.length} audits</p>
        </div>
        <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>Schedule Audit</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card><p className="text-sm text-gray-500 dark:text-slate-400">Completed</p><p className="text-2xl font-bold text-emerald-600 mt-1">{audits.filter(a => a.status === 'completed').length}</p></Card>
        <Card><p className="text-sm text-gray-500 dark:text-slate-400">In Progress</p><p className="text-2xl font-bold text-blue-600 mt-1">{audits.filter(a => a.status === 'in-progress').length}</p></Card>
        <Card><p className="text-sm text-gray-500 dark:text-slate-400">Pending</p><p className="text-2xl font-bold text-amber-600 mt-1">{audits.filter(a => a.status === 'pending').length}</p></Card>
        <Card><p className="text-sm text-gray-500 dark:text-slate-400">Total Discrepancies</p><p className="text-2xl font-bold text-red-600 mt-1">{audits.reduce((s, a) => s + a.discrepancies, 0)}</p></Card>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Audit</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden sm:table-cell">Department</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden md:table-cell">Auditor</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden lg:table-cell">Period</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Progress</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
              {audits.map((audit) => (
                <tr key={audit.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 dark:bg-slate-700 rounded-lg">
                        <ClipboardCheck className="h-4 w-4 text-gray-500 dark:text-slate-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-slate-100">{audit.name}</p>
                        <p className="text-xs text-gray-400 dark:text-slate-500">{audit.verified}/{audit.totalAssets} verified · {audit.discrepancies} issues</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden sm:table-cell">{audit.department}</td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden md:table-cell">{audit.auditor}</td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden lg:table-cell text-xs">{formatDate(audit.startDate)} - {formatDate(audit.endDate)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 dark:bg-slate-700 rounded-full max-w-[100px]">
                        <div
                          className={cn('h-2 rounded-full', audit.progress === 100 ? 'bg-emerald-500' : 'bg-primary-500')}
                          style={{ width: `${audit.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-slate-400">{audit.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><Badge status={audit.status === 'completed' ? 'resolved' : audit.status === 'in-progress' ? 'in-progress' : 'pending'}>{audit.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Schedule Audit" size="md">
        <div className="space-y-4">
          <Input label="Audit Name" placeholder="e.g., Q4 2024 IT Audit" />
          <Select label="Department" options={[{ value: 'all', label: 'All Departments' }, { value: 'eng', label: 'Engineering' }, { value: 'sales', label: 'Sales' }]} />
          <Input label="Auditor" placeholder="Auditor name" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" />
            <Input label="End Date" type="date" />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Audit scheduled successfully', 'success'); setShowModal(false); }}>Schedule</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
