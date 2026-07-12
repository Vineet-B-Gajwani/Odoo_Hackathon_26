import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, MapPin, Calendar, DollarSign, Shield, Hash, QrCode, Edit, Clock } from 'lucide-react';
import { assets, allocations, maintenanceRecords } from '../../data/mockData';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Tabs from '../../components/ui/Tabs';
import { formatDate, formatCurrency } from '../../utils/helpers';

export default function AssetDetails() {
  const { id } = useParams();
  const asset = assets.find((a) => a.id === id) || assets[0];
  const assetAllocations = allocations.filter((a) => a.assetId === asset.id);
  const assetMaintenance = maintenanceRecords.filter((m) => m.assetId === asset.id);

  const timeline = [
    { date: '2024-08-01', action: 'Maintenance Scheduled', desc: 'Annual inspection', type: 'maintenance' },
    { date: '2024-07-15', action: 'Status Updated', desc: 'Condition: Excellent', type: 'update' },
    { date: '2024-06-01', action: 'Allocated', desc: `Assigned to ${asset.assignedTo || 'N/A'}`, type: 'allocation' },
    { date: asset.purchaseDate, action: 'Registered', desc: 'Added to inventory', type: 'registered' },
  ];

  const detailRows = [
    { icon: Hash, label: 'Serial Number', value: asset.serialNumber },
    { icon: MapPin, label: 'Location', value: asset.location },
    { icon: Calendar, label: 'Purchase Date', value: formatDate(asset.purchaseDate) },
    { icon: DollarSign, label: 'Value', value: formatCurrency(asset.value) },
    { icon: Shield, label: 'Warranty Until', value: formatDate(asset.warranty) },
    { icon: Package, label: 'Condition', value: asset.condition },
  ];

  const tabs = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {detailRows.map((row) => (
            <div key={row.label} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-slate-700/30">
              <div className="p-2 bg-white dark:bg-slate-700 rounded-lg">
                <row.icon className="h-4 w-4 text-gray-500 dark:text-slate-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400">{row.label}</p>
                <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{row.value}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'timeline',
      label: 'History',
      content: (
        <div className="space-y-4">
          {timeline.map((item, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="h-8 w-8 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                  <Clock className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                </div>
                {idx < timeline.length - 1 && <div className="w-px h-full bg-gray-200 dark:bg-slate-700 my-1" />}
              </div>
              <div className="pb-4">
                <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{item.action}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">{item.desc}</p>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{formatDate(item.date)}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      count: assetMaintenance.length,
      content: assetMaintenance.length > 0 ? (
        <div className="space-y-3">
          {assetMaintenance.map((m) => (
            <div key={m.id} className="p-4 rounded-xl border border-gray-200 dark:border-slate-700">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{m.type} - {m.description}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Reported: {formatDate(m.reportedDate)}</p>
                </div>
                <Badge status={m.status}>{m.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-slate-400 py-8 text-center">No maintenance records</p>
      ),
    },
    {
      id: 'allocations',
      label: 'Allocations',
      count: assetAllocations.length,
      content: assetAllocations.length > 0 ? (
        <div className="space-y-3">
          {assetAllocations.map((a) => (
            <div key={a.id} className="p-4 rounded-xl border border-gray-200 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={a.employee} />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{a.employee}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{a.department} · Since {formatDate(a.allocatedDate)}</p>
                </div>
              </div>
              <Badge status={a.status}>{a.status}</Badge>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-slate-400 py-8 text-center">No allocation history</p>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/assets" className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300">
        <ArrowLeft className="h-4 w-4" /> Back to Assets
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col items-center text-center">
              <div className="h-32 w-32 rounded-2xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center mb-4">
                <Package className="h-16 w-16 text-gray-300 dark:text-slate-500" />
              </div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{asset.name}</h2>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{asset.id}</p>
              <Badge status={asset.status} className="mt-3">{asset.status}</Badge>
            </div>
          </Card>

          {/* QR Code Placeholder */}
          <Card>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-32 w-32 bg-gray-50 dark:bg-slate-700 rounded-xl mb-3">
                <QrCode className="h-20 w-20 text-gray-300 dark:text-slate-500" />
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Asset QR Code</p>
            </div>
          </Card>

          {/* Assigned To */}
          {asset.assignedTo && (
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 mb-3">Currently Assigned To</p>
              <div className="flex items-center gap-3">
                <Avatar name={asset.assignedTo} size="lg" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-slate-100">{asset.assignedTo}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{asset.department}</p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Asset Information</h2>
              <Button variant="outline" size="sm" icon={Edit}>Edit</Button>
            </div>
            <Tabs tabs={tabs} defaultTab="overview" />
          </Card>
        </div>
      </div>
    </div>
  );
}
