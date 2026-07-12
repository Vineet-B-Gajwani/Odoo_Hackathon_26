import { useState } from 'react';
import { Plus, Users, Package, DollarSign } from 'lucide-react';
import { departments } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';


export default function Departments() {
  const { addToast } = useToast();
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Departments</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{departments.length} departments</p>
        </div>
        <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>Add Department</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => (
          <Card key={dept.id} hover className="cursor-pointer">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: dept.color + '15' }}>
                  <div className="h-5 w-5 rounded-md" style={{ backgroundColor: dept.color }} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100">{dept.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">Head: {dept.head}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-slate-700/30 text-center">
                <Users className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-gray-900 dark:text-slate-100">{dept.employeeCount}</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400">Employees</p>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-slate-700/30 text-center">
                <Package className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-gray-900 dark:text-slate-100">{dept.assetCount}</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400">Assets</p>
              </div>
              <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-slate-700/30 text-center">
                <DollarSign className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                <p className="text-lg font-bold text-gray-900 dark:text-slate-100">{(dept.budget / 1000).toFixed(0)}K</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400">Budget</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Department" size="md">
        <div className="space-y-4">
          <Input label="Department Name" placeholder="e.g., Engineering" />
          <Input label="Department Head" placeholder="e.g., John Doe" />
          <Input label="Budget" type="number" placeholder="100000" />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Department created successfully', 'success'); setShowModal(false); }}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
