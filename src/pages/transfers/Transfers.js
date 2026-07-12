import { useState } from 'react';
import { Plus, ArrowRight, Building2 } from 'lucide-react';
import { transfers } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input, { TextArea } from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { formatDate } from '../../utils/helpers';
import { cn } from '../../utils/helpers';

const statusTabs = ['All', 'Pending', 'Approved', 'Rejected'];

export default function Transfers() {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('All');
  const [showModal, setShowModal] = useState(false);

  const filtered = activeTab === 'All' ? transfers : transfers.filter(t => t.status === activeTab.toLowerCase());

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Transfer Requests</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{transfers.length} total requests</p>
        </div>
        <Button size="sm" icon={Plus} onClick={() => setShowModal(true)}>New Transfer</Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 rounded-xl p-1 w-fit">
        {statusTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              activeTab === tab ? 'bg-white dark:bg-slate-700 shadow-sm text-gray-900 dark:text-slate-100' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700'
            )}
          >
            {tab}
            <span className="ml-1.5 text-xs">{tab === 'All' ? transfers.length : transfers.filter(t => t.status === tab.toLowerCase()).length}</span>
          </button>
        ))}
      </div>

      {/* Transfer Cards */}
      <div className="space-y-4">
        {filtered.map((transfer) => (
          <Card key={transfer.id} hover>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-slate-100">{transfer.assetName}</h3>
                  <Badge status={transfer.status}>{transfer.status}</Badge>
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400 mb-3">{transfer.reason}</p>
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600 dark:text-slate-400">{transfer.from}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-300 dark:text-slate-600" />
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600 dark:text-slate-400">{transfer.to}</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-2 mb-1">
                  <Avatar name={transfer.requestedBy} size="sm" />
                  <span className="text-sm text-gray-700 dark:text-slate-300">{transfer.requestedBy}</span>
                </div>
                <p className="text-xs text-gray-400 dark:text-slate-500">{formatDate(transfer.requestDate)}</p>
                {transfer.status === 'pending' && (
                  <div className="flex items-center gap-2 mt-3">
                    <Button size="sm" variant="outline" onClick={() => addToast('Transfer rejected', 'warning')}>Reject</Button>
                    <Button size="sm" onClick={() => addToast('Transfer approved', 'success')}>Approve</Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Request Transfer" size="md">
        <div className="space-y-4">
          <Input label="Asset ID" placeholder="e.g., AST-001" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="From Department" placeholder="Current dept" />
            <Input label="To Department" placeholder="Target dept" />
          </div>
          <TextArea label="Reason" placeholder="Why is this transfer needed?" />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={() => { addToast('Transfer request submitted', 'success'); setShowModal(false); }}>Submit</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
