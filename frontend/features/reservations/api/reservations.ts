import { apiFetch } from '@/features/shared/lib/api';
import type { Concert } from '@/features/concerts/api/concerts';

export type ReservationStatus = 'ACTIVE' | 'CANCELLED';

export interface Reservation {
  id: string;
  userId: string;
  concertId: string;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
  concert?: Concert;
  user?: { id: string; email: string; role: string };
}

export const reserve = (concertId: string) =>
  apiFetch<Reservation>('/reservations', { method: 'POST', body: { concertId } });

export const cancelReservation = (id: string) =>
  apiFetch<Reservation>(`/reservations/${id}`, { method: 'DELETE' });

export const getMyReservations = () =>
  apiFetch<Reservation[]>('/reservations/mine');

export const getAllReservations = () =>
  apiFetch<Reservation[]>('/reservations');
