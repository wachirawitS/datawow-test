import { apiFetch } from '@/features/shared/lib/api';

export interface LoginResponse {
  accessToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: 'ADMIN' | 'USER';
}

export function decodeToken(token: string): JwtPayload {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(base64)) as JwtPayload;
}

export function saveToken(token: string) {
  localStorage.setItem('token', token);
}

export function getToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem('token') : null;
}

export function clearToken() {
  localStorage.removeItem('token');
}

async function doLogin(email: string, password: string): Promise<{ accessToken: string; payload: JwtPayload }> {
  const { accessToken } = await apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  const payload = decodeToken(accessToken);
  return { accessToken, payload };
}

export async function loginAdmin(email: string, password: string): Promise<JwtPayload> {
  const { accessToken, payload } = await doLogin(email, password);
  if (payload.role !== 'ADMIN') {
    throw new Error('Access denied. This account does not have admin privileges.');
  }
  saveToken(accessToken);
  return payload;
}

export async function loginUser(email: string, password: string): Promise<JwtPayload> {
  const { accessToken, payload } = await doLogin(email, password);
  if (payload.role !== 'USER') {
    throw new Error('Access denied. Please use the admin portal instead.');
  }
  saveToken(accessToken);
  return payload;
}

export async function register(email: string, password: string): Promise<void> {
  await apiFetch('/auth/register', {
    method: 'POST',
    body: { email, password },
  });
}
