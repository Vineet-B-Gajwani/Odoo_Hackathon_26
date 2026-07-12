import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Box, ArrowLeft, Mail } from 'lucide-react';
import Button from '../../components/ui/Button';

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background dark:bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-12 w-12 bg-primary-600 rounded-xl mb-6">
            <Box className="h-6 w-6 text-white" />
          </div>

          {submitted ? (
            <>
              <div className="mx-auto mb-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl w-fit">
                <Mail className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Check your email</h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
                We've sent a password reset link to your email address. Please check your inbox.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 mt-6 text-sm font-medium text-primary-600 hover:text-primary-500"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Reset your password</h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
                Enter your email and we'll send you a reset link
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5 text-left">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    className="block w-full rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    placeholder="james@assetflow.com"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>
                <Button type="submit" loading={loading} className="w-full">
                  Send reset link
                </Button>
              </form>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 mt-6 text-sm font-medium text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
