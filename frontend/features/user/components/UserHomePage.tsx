'use client';

import { useState, useEffect, useCallback } from 'react';
import Toast from '@/features/shared/components/ui/Toast';
import { getConcerts, type Concert } from '@/features/concerts/api/concerts';
import { getMyReservations, reserve, cancelReservation, type Reservation } from '@/features/reservations/api/reservations';

function PersonIcon() {
  return (
    <svg className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

interface ConcertWithReservation extends Concert {
  myReservation: Reservation | null;
}

export default function UserHomePage() {
  const [concerts, setConcerts] = useState<ConcertWithReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [concertData, myReservations] = await Promise.all([
        getConcerts(),
        getMyReservations(),
      ]);

      const activeMap = new Map(
        myReservations
          .filter((r) => r.status === 'ACTIVE')
          .map((r) => [r.concertId, r]),
      );

      setConcerts(
        concertData.map((c) => ({
          ...c,
          myReservation: activeMap.get(c.id) ?? null,
        })),
      );
    } catch {
      // auth guard will redirect on expired token
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleReserve(concertId: string) {
    setActionId(concertId);
    try {
      await reserve(concertId);
      await fetchData();
      setToast('Reserved successfully');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to reserve');
    } finally {
      setActionId(null);
    }
  }

  async function handleCancel(reservationId: string, concertId: string) {
    setActionId(concertId);
    try {
      await cancelReservation(reservationId);
      await fetchData();
      setToast('Cancelled successfully');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Failed to cancel');
    } finally {
      setActionId(null);
    }
  }

  if (loading) {
    return <div className="p-8 text-gray-400 text-sm">Loading…</div>;
  }

  return (
    <div className="p-8">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="flex flex-col gap-4">
        {concerts.length === 0 && (
          <p className="text-gray-400 text-sm">No concerts available.</p>
        )}
        {concerts.map((concert) => {
          const busy = actionId === concert.id;
          return (
            <div key={concert.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-primary mb-3">{concert.name}</h3>
              <hr className="border-gray-200 mb-4" />
              {concert.description && (
                <p className="text-gray-600 text-sm leading-relaxed mb-4">{concert.description}</p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <PersonIcon />
                  <span className="text-sm">{concert.totalSeats.toLocaleString()}</span>
                </div>

                {concert.myReservation ? (
                  <button
                    disabled={busy}
                    onClick={() => handleCancel(concert.myReservation!.id, concert.id)}
                    className="bg-danger text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {busy ? '…' : 'Cancel'}
                  </button>
                ) : (
                  <button
                    disabled={busy || concert.reservedSeats >= concert.totalSeats}
                    onClick={() => handleReserve(concert.id)}
                    className="bg-primary text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {busy ? '…' : concert.reservedSeats >= concert.totalSeats ? 'Full' : 'Reserve'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
