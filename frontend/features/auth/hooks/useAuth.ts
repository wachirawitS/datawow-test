'use client';

import { useState, useEffect } from 'react';
import { decodeToken, getToken, type JwtPayload } from '@/features/auth/api/auth';

interface AuthState {
  ready: boolean;
  token: string | null;
  payload: JwtPayload | null;
  role: 'ADMIN' | 'USER' | null;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    ready: false,
    token: null,
    payload: null,
    role: null,
  });

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setState({ ready: true, token: null, payload: null, role: null });
      return;
    }
    try {
      const payload = decodeToken(token);
      setState({ ready: true, token, payload, role: payload.role });
    } catch {
      setState({ ready: true, token: null, payload: null, role: null });
    }
  }, []);

  return state;
}
