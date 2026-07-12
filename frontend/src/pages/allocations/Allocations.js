import { useState } from 'react';
import { Plus, ArrowLeftRight } from 'lucide-react';
import { allocations } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input, { Select } from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { formatDate } from '../../utils/helpers';
import { assets, employees } from '../../data/mockData';

export default function Allocations() {
  const { addToast } = useToast();
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Asset Allocations</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{allocations.length} active allocations</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={ArrowLeftRight}>Return Asset</Button>
          <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>Allocate Asset</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-gray-500 dark:text-slate-400">Active Allocations</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-1">{allocations.filter(a => a.status === 'active').length}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 dark:text-slate-400">Overdue Returns</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{allocations.filter(a => a.status === 'overdue').length}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 dark:text-slate-400">Available to Allocate</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{assets.filter(a => a.status === 'available').length}</p>
        </Card>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Asset</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden sm:table-cell">Employee</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden md:table-cell">Department</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden lg:table-cell">Allocated</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden lg:table-cell">Expected Return</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
              {allocations.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-900 dark:text-slate-100">{a.assetName}</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">{a.assetId}</p>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <div className="flex items-center gap-2">
                      <Avatar name={a.employee} size="sm" />
                      <span className="text-gray-700 dark:text-slate-300">{a.employee}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden md:table-cell">{a.department}</td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden lg:table-cell">{formatDate(a.allocatedDate)}</td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden lg:table-cell">{a.expectedReturn ? formatDate(a.expectedReturn) : '—'}</td>
                  <td className="px-4 py-3.5"><Badge status={a.status}>{a.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Allocate Asset" size="md">
        <div className="space-y-4">
          <Select label="Asset" options={[{ value: '', label: 'Select asset' }, ...assets.filter(a => a.status === 'available').map(a => ({ value: a.id, label: `${a.name} (${a.id})` }))]} />
          <Select label="Employee" options={[{ value: '', label: 'Select employee' }, ...employees.map(e => ({ value: e.id, label: e.name }))]} />
          <Input label="Expected Return Date" type="date" />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Asset allocated successfully', 'success'); setShowModal(false); }}>Allocate</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
