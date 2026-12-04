import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Expense } from '../types/expense';
import { formatDateDisplay, formatINR } from '../utils/formatters';

interface ConfirmDeleteModalProps {
  expense: Expense | null;
  onConfirm: (id: string) => void;
  onCancel: () => void;
}

export function ConfirmDeleteModal({
  expense,
  onConfirm,
  onCancel,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!expense) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expense, onCancel]);

  if (!expense) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-700/80 bg-[#10162B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="delete-modal-title" className="text-base font-semibold text-white">
                Delete Expense
              </h2>
              <p className="text-xs text-slate-400">This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-slate-800 bg-[#0B1021] p-4">
          <p className="text-sm font-medium text-slate-100">{expense.title}</p>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono-num font-semibold text-rose-300 tabular-nums">
              {formatINR(expense.amount)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{expense.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatDateDisplay(expense.date)}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-700/80 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(expense.id)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Delete Expense
          </button>
        </div>
      </div>
    </div>
  );
}
