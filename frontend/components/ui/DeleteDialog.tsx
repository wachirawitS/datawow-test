'use client';

interface DeleteDialogProps {
  concertName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteDialog({ concertName, onCancel, onConfirm }: DeleteDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onCancel} />

      {/* Dialog */}
      <div className="relative bg-white rounded-2xl shadow-xl p-6 w-80 flex flex-col items-center gap-4">
        <button onClick={onCancel} className="absolute top-3 right-3 text-white bg-danger rounded-full w-6 h-6 flex items-center justify-center hover:opacity-90">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <p className="text-center text-sm font-medium mt-2">
          Are you sure to delete?<br />
          <span className="font-semibold">&quot;{concertName}&quot;</span>
        </p>

        <div className="flex gap-3 w-full">
          <button
            onClick={onCancel}
            className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-danger text-white py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}
