import { useState } from 'react';
import { Plus, Grid, List } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { categories } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';

export default function Categories() {
  const { addToast } = useToast();
  const [viewMode, setViewMode] = useState('grid');
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Categories</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{categories.length} asset categories</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-gray-100 dark:bg-slate-700 rounded-xl p-1">
            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-white dark:bg-slate-600 shadow-sm' : ''}`}>
              <Grid className="h-4 w-4 text-gray-600 dark:text-slate-300" />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-slate-600 shadow-sm' : ''}`}>
              <List className="h-4 w-4 text-gray-600 dark:text-slate-300" />
            </button>
          </div>
          <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>Add Category</Button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = LucideIcons[cat.icon] || LucideIcons.Package;
            return (
              <Card key={cat.id} hover className="cursor-pointer">
                <div className="flex items-start gap-3">
                  <div className="p-3 rounded-xl" style={{ backgroundColor: cat.color + '15' }}>
                    <Icon className="h-6 w-6" style={{ color: cat.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100">{cat.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{cat.description}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-slate-100 mt-3">{cat.count}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">assets</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
          {categories.map((cat, idx) => {
            const Icon = LucideIcons[cat.icon] || LucideIcons.Package;
            return (
              <div key={cat.id} className={`flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors ${idx !== categories.length - 1 ? 'border-b border-gray-100 dark:border-slate-700/50' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: cat.color + '15' }}>
                    <Icon className="h-5 w-5" style={{ color: cat.color }} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-slate-100">{cat.name}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{cat.description}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">{cat.count} assets</span>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Category" size="md">
        <div className="space-y-4">
          <Input label="Category Name" placeholder="e.g., Laptops" />
          <Input label="Description" placeholder="Brief description..." />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Category created successfully', 'success'); setShowModal(false); }}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
