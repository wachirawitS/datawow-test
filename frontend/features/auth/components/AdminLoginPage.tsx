'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AuthLayout from '@/features/auth/components/AuthLayout';
import PasswordInput from '@/features/shared/components/ui/PasswordInput';
import { PersonIcon } from '@/features/shared/components/ui/FormIcons';
import { loginAdmin } from '@/features/auth/api/auth';

const schema = z.object({
  email: z.email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError('');
    try {
      await loginAdmin(values.email, values.password);
      router.push('/admin/home');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  return (
    <AuthLayout
      quote='"Powering the tools that power the team."'
      description="Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean non"
    >
      <h1 className="text-3xl font-bold mb-8 text-center">Login</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <div className={`flex items-center border rounded-lg px-3 py-2.5 gap-2 transition-colors ${errors.email ? 'border-danger' : 'border-gray-300 focus-within:border-primary'}`}>
            <PersonIcon />
            <input
              type="email"
              placeholder="Enter your Email Address"
              {...register('email')}
              className="flex-1 outline-none text-sm placeholder-gray-400"
            />
          </div>
          {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <PasswordInput
            placeholder="Enter your Password"
            hasError={!!errors.password}
            {...register('password')}
          />
          {errors.password && <p className="text-danger text-xs mt-1">{errors.password.message}</p>}
        </div>

        {serverError && <p className="text-danger text-sm text-center">{serverError}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary text-white py-3 rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Logging in…' : 'Login as Administrator'}
        </button>
      </form>

      <p className="text-center text-sm mt-6 text-gray-600">
        Don&apos;t have an account?{' '}
        <Link href="/admin/signup" className="text-primary font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
