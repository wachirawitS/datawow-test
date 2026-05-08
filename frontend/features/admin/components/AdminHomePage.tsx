'use client';

import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Toast from '@/features/shared/components/ui/Toast';
import DeleteDialog from '@/features/shared/components/ui/DeleteDialog';
import { getConcerts, createConcert, deleteConcert, type Concert } from '@/features/concerts/api/concerts';
import { getAllReservations } from '@/features/reservations/api/reservations';

const createSchema = z.object({
  name: z.string().min(1, 'Concert name is required'),
  totalSeats: z.number().int().min(1, 'Must be at least 1'),
  description: z.string().optional(),
});

type CreateForm = z.infer<typeof createSchema>;

function PersonIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function AwardIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

function XCircleIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}

export default function AdminHomePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'create'>('overview');
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [cancelCount, setCancelCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Concert | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
    defaultValues: { totalSeats: 500 },
  });

  const fetchData = useCallback(async () => {
    try {
      const [concertData, reservationData] = await Promise.all([
        getConcerts(),
        getAllReservations(),
      ]);
      setConcerts(concertData);
      setCancelCount(reservationData.filter((r) => r.status === 'CANCELLED').length);
    } catch {
      // silently fail — auth guard will redirect if token expired
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalSeats = concerts.reduce((sum, c) => sum + c.totalSeats, 0);
  const totalReserved = concerts.reduce((sum, c) => sum + c.reservedSeats, 0);

  async function onCreate(values: CreateForm) {
    await createConcert({
      name: values.name,
      totalSeats: values.totalSeats,
      description: values.description || undefined,
    });
    reset({ totalSeats: 500 });
    setActiveTab('overview');
    await fetchData();
    setToast('Create successfully');
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteConcert(deleteTarget.id);
    setDeleteTarget(null);
    await fetchData();
    setToast('Delete successfully');
  }

  if (loading) {
    return <div className="p-8 text-gray-400 text-sm">Loading…</div>;
  }

  return (
    <div className="p-8">
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      {deleteTarget && (
        <DeleteDialog
          concertName={deleteTarget.name}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-primary rounded-xl p-6 flex flex-col items-center gap-2 text-white">
          <PersonIcon />
          <span className="text-sm">Total of seats</span>
          <span className="text-4xl font-bold">{totalSeats}</span>
        </div>
        <div className="bg-teal rounded-xl p-6 flex flex-col items-center gap-2 text-white">
          <AwardIcon />
          <span className="text-sm">Reserve</span>
          <span className="text-4xl font-bold">{totalReserved}</span>
        </div>
        <div className="bg-danger rounded-xl p-6 flex flex-col items-center gap-2 text-white">
          <XCircleIcon />
          <span className="text-sm">Cancel</span>
          <span className="text-4xl font-bold">{cancelCount}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {(['overview', 'create'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 pb-3 text-sm font-medium border-b-2 -mb-px capitalize transition-colors ${
              activeTab === tab
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'overview' ? 'Overview' : 'Create'}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="flex flex-col gap-4">
          {concerts.length === 0 && (
            <p className="text-gray-400 text-sm">No concerts yet.</p>
          )}
          {concerts.map((concert) => (
            <div key={concert.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-primary mb-3">{concert.name}</h3>
              <hr className="border-gray-200 mb-4" />
              {concert.description && (
                <p className="text-gray-600 text-sm leading-relaxed mb-4">{concert.description}</p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <PersonIcon className="w-5 h-5" />
                  <span className="text-sm">{concert.totalSeats.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => setDeleteTarget(concert)}
                  className="flex items-center gap-2 bg-danger text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  <TrashIcon />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create */}
      {activeTab === 'create' && (
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-2xl font-semibold text-primary mb-4">Create</h2>
          <hr className="border-gray-200 mb-6" />

          <form onSubmit={handleSubmit(onCreate)} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Concert Name</label>
                <input
                  type="text"
                  placeholder="Please input concert name"
                  {...register('name')}
                  className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none transition-colors ${errors.name ? 'border-danger' : 'border-gray-300 focus:border-primary'}`}
                />
                {errors.name && <p className="text-danger text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Total of seat</label>
                <div className={`flex items-center border rounded-lg px-3 py-2.5 gap-2 transition-colors ${errors.totalSeats ? 'border-danger' : 'border-gray-300 focus-within:border-primary'}`}>
                  <input
                    type="number"
                    min="1"
                    {...register('totalSeats', { valueAsNumber: true })}
                    className="flex-1 outline-none text-sm"
                  />
                  <PersonIcon className="w-5 h-5 text-gray-400" />
                </div>
                {errors.totalSeats && <p className="text-danger text-xs mt-1">{errors.totalSeats.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                placeholder="Please input description"
                rows={4}
                {...register('description')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-primary transition-colors resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <SaveIcon />
                {isSubmitting ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
