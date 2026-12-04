import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Expense, ExpenseCategory, PaymentMethod } from '../types/expense';
import { ExpenseForm } from './ExpenseForm';

interface EditExpenseModalProps {
  expense: Expense | null;
  onSave: (
    id: string,
    data: {
      title: string;
      amount: number;
      category: ExpenseCategory;
      date: string;
      paymentMethod: PaymentMethod;
      description: string;
    }
  ) => void;
  onClose: () => void;
  onValidationError?: (message: string) => void;
}

export function EditExpenseModal({
  expense,
  onSave,
  onClose,
  onValidationError,
}: EditExpenseModalProps) {
  useEffect(() => {
    if (!expense) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expense, onClose]);

  if (!expense) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700/80 bg-[#10162B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 id="edit-modal-title" className="text-lg font-semibold text-white">
              Edit Expense
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Update transaction details and save changes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ExpenseForm
          key={expense.id}
          initialExpense={expense}
          submitLabel="Save Changes"
          onSubmit={(data) => onSave(expense.id, data)}
          onCancel={onClose}
          onValidationError={onValidationError}
        />
      </div>
    </div>
  );
}
