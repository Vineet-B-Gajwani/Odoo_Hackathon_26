import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input, { TextArea, Select, FileUpload } from '../../components/ui/Input';
import { useToast } from '../../contexts/ToastContext';
import { categories, departments } from '../../data/mockData';

export default function RegisterAsset() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => {
    addToast('Asset registered successfully!', 'success');
    navigate('/assets');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <Link to="/assets" className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700">
        <ArrowLeft className="h-4 w-4" /> Back to Assets
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Register New Asset</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Add a new asset to your inventory</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Asset Name"
              placeholder="e.g., MacBook Pro 16 inch"
              error={errors.name?.message}
              {...register('name', { required: 'Asset name is required' })}
            />
            <Input
              label="Serial Number"
              placeholder="e.g., SN-MBP-2024-001"
              error={errors.serialNumber?.message}
              {...register('serialNumber', { required: 'Serial number is required' })}
            />
            <Select
              label="Category"
              error={errors.category?.message}
              options={[{ value: '', label: 'Select category' }, ...categories.map(c => ({ value: c.name, label: c.name }))]}
              {...register('category', { required: 'Category is required' })}
            />
            <Select
              label="Department"
              options={[{ value: '', label: 'Select department' }, ...departments.map(d => ({ value: d.name, label: d.name }))]}
              {...register('department')}
            />
            <Input
              label="Location"
              placeholder="e.g., Building A, Floor 3"
              {...register('location')}
            />
            <Select
              label="Condition"
              options={[
                { value: 'New', label: 'New' },
                { value: 'Excellent', label: 'Excellent' },
                { value: 'Good', label: 'Good' },
                { value: 'Fair', label: 'Fair' },
                { value: 'Poor', label: 'Poor' },
              ]}
              {...register('condition')}
            />
          </div>
          <div className="mt-4">
            <TextArea label="Description" placeholder="Brief description of the asset..." rows={3} {...register('description')} />
          </div>
        </Card>

        {/* Purchase Info */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Purchase Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Purchase Date"
              type="date"
              error={errors.purchaseDate?.message}
              {...register('purchaseDate', { required: 'Purchase date is required' })}
            />
            <Input
              label="Purchase Price"
              type="number"
              placeholder="0.00"
              helperText="Enter the value in USD"
              error={errors.value?.message}
              {...register('value', { required: 'Purchase price is required' })}
            />
            <Input
              label="Warranty Expiry"
              type="date"
              {...register('warranty')}
            />
            <Input
              label="Vendor / Supplier"
              placeholder="e.g., Apple Inc."
              {...register('vendor')}
            />
          </div>
        </Card>

        {/* Images */}
        <Card>
          <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-4">Asset Image</h3>
          <FileUpload label="" accept="image/*" />
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" type="button" onClick={() => navigate('/assets')}>Cancel</Button>
          <Button type="submit">Register Asset</Button>
        </div>
      </form>
    </div>
  );
}
