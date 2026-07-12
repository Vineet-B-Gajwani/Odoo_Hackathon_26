import { useState } from 'react';
import { Plus, Clock, CheckCircle2, XCircle, Wrench } from 'lucide-react';
import { maintenanceRecords } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

import Modal from '../../components/ui/Modal';
import Input, { TextArea, Select } from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { formatDate, formatCurrency, cn } from '../../utils/helpers';

const columns = [
  { key: 'pending', label: 'Pending', icon: Clock, color: 'border-yellow-400' },
  { key: 'approved', label: 'Approved', icon: CheckCircle2, color: 'border-blue-400' },
  { key: 'in-progress', label: 'In Progress', icon: Wrench, color: 'border-primary-400' },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2, color: 'border-emerald-400' },
  { key: 'rejected', label: 'Rejected', icon: XCircle, color: 'border-red-400' },
];

const priorityColors = {
  high: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
  medium: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
  low: 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
};

export default function Maintenance() {
  const { addToast } = useToast();
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Maintenance</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{maintenanceRecords.length} records</p>
        </div>
        <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>Request Maintenance</Button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {columns.map((col) => {
          const items = maintenanceRecords.filter(m => m.status === col.key);
          return (
            <div key={col.key}>
              <div className={cn('flex items-center gap-2 mb-3 pb-2 border-b-2', col.color)}>
                <col.icon className="h-4 w-4 text-gray-500 dark:text-slate-400" />
                <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">{col.label}</h3>
                <span className="ml-auto text-xs font-medium bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-full">{items.length}</span>
              </div>
              <div className="space-y-3">
                {items.map((item) => (
                  <Card key={item.id} hover className="cursor-pointer">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.assetName}</p>
                        <span className={cn('px-2 py-0.5 text-[10px] font-medium rounded-full border', priorityColors[item.priority])}>
                          {item.priority}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2">{item.description}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-gray-400 dark:text-slate-500">{formatDate(item.reportedDate)}</span>
                        {item.estimatedCost && (
                          <span className="text-xs font-medium text-gray-600 dark:text-slate-400">{formatCurrency(item.estimatedCost)}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        <span className="text-gray-400">Type:</span> {item.type}
                      </p>
                    </div>
                  </Card>
                ))}
                {items.length === 0 && (
                  <div className="py-8 text-center">
                    <p className="text-xs text-gray-400 dark:text-slate-500">No items</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Request Maintenance" size="md">
        <div className="space-y-4">
          <Input label="Asset ID" placeholder="e.g., AST-005" />
          <Select label="Type" options={[{ value: 'repair', label: 'Repair' }, { value: 'preventive', label: 'Preventive' }, { value: 'inspection', label: 'Inspection' }]} />
          <Select label="Priority" options={[{ value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }]} />
          <TextArea label="Description" placeholder="Describe the issue..." />
          <Input label="Estimated Cost" type="number" placeholder="0.00" />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Maintenance request submitted', 'success'); setShowModal(false); }}>Submit</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
