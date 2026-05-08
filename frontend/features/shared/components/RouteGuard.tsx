'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface RouteGuardProps {
  requiredRole?: 'ADMIN' | 'USER';
  children: React.ReactNode;
}

export default function RouteGuard({ requiredRole, children }: RouteGuardProps) {
  const { ready, role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!role) {
      router.replace(requiredRole === 'ADMIN' ? '/admin/login' : '/user/login');
    } else if (requiredRole === 'ADMIN' && role !== 'ADMIN') {
      router.replace('/user/home');
    }
  }, [ready, role, requiredRole, router]);

  if (!ready) return null;
  if (!role) return null;
  if (requiredRole === 'ADMIN' && role !== 'ADMIN') return null;

  return <>{children}</>;
}
