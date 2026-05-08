import { apiFetch } from '@/features/shared/lib/api';

export interface Concert {
  id: string;
  name: string;
  description: string | null;
  totalSeats: number;
  reservedSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConcertInput {
  name: string;
  description?: string;
  totalSeats: number;
}

export const getConcerts = () => apiFetch<Concert[]>('/concerts');

export const createConcert = (data: CreateConcertInput) =>
  apiFetch<Concert>('/concerts', { method: 'POST', body: data });

export const deleteConcert = (id: string) =>
  apiFetch<void>(`/concerts/${id}`, { method: 'DELETE' });
