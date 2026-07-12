import { cn } from '../../utils/helpers';

export default function Input({
  label,
  error,
  helperText,
  className,
  id,
  type = 'text',
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={cn(
          'block w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 shadow-sm transition-colors',
          'placeholder:text-gray-400 dark:placeholder:text-slate-500',
          'focus:outline-none focus:ring-2 focus:ring-offset-0',
          'dark:bg-slate-800 dark:text-slate-100',
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20 dark:border-red-500'
            : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-600 dark:focus:border-primary-500'
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-slate-400">{helperText}</p>
      )}
    </div>
  );
}

export function TextArea({ label, error, helperText, className, id, rows = 4, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          'block w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 shadow-sm transition-colors resize-none',
          'placeholder:text-gray-400 dark:placeholder:text-slate-500',
          'focus:outline-none focus:ring-2 focus:ring-offset-0',
          'dark:bg-slate-800 dark:text-slate-100',
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
            : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-600'
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-slate-400">{helperText}</p>
      )}
    </div>
  );
}

export function Select({ label, error, helperText, className, id, options = [], ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={cn(
          'block w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 shadow-sm transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-offset-0',
          'dark:bg-slate-800 dark:text-slate-100',
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
            : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500/20 dark:border-slate-600'
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-slate-400">{helperText}</p>
      )}
    </div>
  );
}

export function FileUpload({ label, onChange, accept, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="flex justify-center rounded-xl border-2 border-dashed border-gray-300 dark:border-slate-600 px-6 py-8 hover:border-primary-400 dark:hover:border-primary-500 transition-colors cursor-pointer">
        <div className="text-center">
          <svg className="mx-auto h-10 w-10 text-gray-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16v-8m0 0l-3 3m3-3l3 3M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="mt-2 flex text-sm text-gray-600 dark:text-slate-400">
            <label className="cursor-pointer font-medium text-primary-600 hover:text-primary-500">
              <span>Upload a file</span>
              <input type="file" className="sr-only" accept={accept} onChange={onChange} />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">PNG, JPG, PDF up to 10MB</p>
        </div>
      </div>
    </div>
  );
}
