import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Filter, MoreHorizontal, Eye, Edit, Trash2, Package, Download } from 'lucide-react';
import { assets as allAssets } from '../../data/mockData';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import SearchBar from '../../components/data/SearchBar';
import Pagination from '../../components/data/Pagination';
import ConfirmDialog from '../../components/feedback/ConfirmDialog';
import { useToast } from '../../contexts/ToastContext';
import { formatCurrency } from '../../utils/helpers';

const statusFilters = ['All', 'Available', 'Allocated', 'Maintenance', 'Retired'];
const ITEMS_PER_PAGE = 8;

export default function AssetList() {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMenu, setShowMenu] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(null);

  const filtered = useMemo(() => {
    return allAssets.filter((a) => {
      const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.id.toLowerCase().includes(search.toLowerCase()) ||
        a.category.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || a.status.toLowerCase() === statusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleDelete = () => {
    addToast('Asset deleted successfully', 'success');
    setDeleteDialog(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Assets</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{allAssets.length} total assets</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={Download}>Export</Button>
          <Link to="/assets/register">
            <Button size="sm" icon={Plus}>Register Asset</Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search assets..." className="flex-1" />
          <div className="flex items-center gap-2 overflow-x-auto">
            <Filter className="h-4 w-4 text-gray-400 flex-shrink-0" />
            {statusFilters.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                  statusFilter === s
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Asset</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden sm:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden md:table-cell">Department</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden lg:table-cell">Assigned To</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 hidden xl:table-cell">Value</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Status</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
              {paginated.map((asset) => (
                <tr key={asset.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                        <Package className="h-5 w-5 text-gray-400 dark:text-slate-500" />
                      </div>
                      <div>
                        <Link to={`/assets/${asset.id}`} className="font-medium text-gray-900 dark:text-slate-100 hover:text-primary-600 transition-colors">
                          {asset.name}
                        </Link>
                        <p className="text-xs text-gray-400 dark:text-slate-500">{asset.id} · {asset.serialNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden sm:table-cell">{asset.category}</td>
                  <td className="px-4 py-3.5 text-gray-600 dark:text-slate-400 hidden md:table-cell">{asset.department}</td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    {asset.assignedTo ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={asset.assignedTo} size="sm" />
                        <span className="text-gray-700 dark:text-slate-300">{asset.assignedTo}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-gray-700 dark:text-slate-300 hidden xl:table-cell font-medium">{formatCurrency(asset.value)}</td>
                  <td className="px-4 py-3.5"><Badge status={asset.status}>{asset.status}</Badge></td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="relative">
                      <button
                        onClick={() => setShowMenu(showMenu === asset.id ? null : asset.id)}
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {showMenu === asset.id && (
                        <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-modal z-10 animate-fade-in overflow-hidden">
                          <Link
                            to={`/assets/${asset.id}`}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700"
                          >
                            <Eye className="h-4 w-4" /> View
                          </Link>
                          <Link
                            to={`/assets/${asset.id}`}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700"
                          >
                            <Edit className="h-4 w-4" /> Edit
                          </Link>
                          <button
                            onClick={() => { setDeleteDialog(asset); setShowMenu(null); }}
                            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paginated.length === 0 && (
          <div className="py-12 text-center">
            <Package className="h-10 w-10 text-gray-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-gray-500 dark:text-slate-400">No assets found matching your criteria</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="border-t border-gray-200 dark:border-slate-700 px-4 py-3">
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteDialog}
        onClose={() => setDeleteDialog(null)}
        onConfirm={handleDelete}
        title="Delete Asset"
        message={`Are you sure you want to delete "${deleteDialog?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
