'use client';

import { useState, useEffect } from 'react';
import { getAllReservations, type Reservation } from '@/features/reservations/api/reservations';

export default function AdminHistoryPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllReservations()
      .then(setReservations)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-gray-400 text-sm">Loading…</div>;
  }

  return (
    <div className="p-8">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left px-6 py-4 font-semibold text-gray-700">Date time</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-700">Username</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-700">Concert name</th>
              <th className="text-left px-6 py-4 font-semibold text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-400">No reservation history yet.</td>
              </tr>
            )}
            {reservations.map((r) => (
              <tr key={r.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-600">
                  {new Date(r.createdAt).toLocaleString('en-GB', {
                    day: '2-digit', month: '2-digit', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', second: '2-digit',
                    hour12: false,
                  })}
                </td>
                <td className="px-6 py-4 text-gray-600">{r.user?.email ?? '-'}</td>
                <td className="px-6 py-4 text-gray-600">{r.concert?.name ?? '-'}</td>
                <td className="px-6 py-4 text-gray-600">{r.status === 'ACTIVE' ? 'Reserve' : 'Cancel'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
