import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AppView, Expense, ExpenseCategory, PaymentMethod } from '../types/expense';
import { formatDateDisplay, formatINR } from '../utils/formatters';
import { CategoryLabel } from './CategoryLabel';
import { ExpenseForm } from './ExpenseForm';

interface AddExpenseViewProps {
  expenses: Expense[];
  onCreateExpense: (data: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    paymentMethod: PaymentMethod;
    description: string;
  }) => void;
  onValidationError: (message: string) => void;
  onNavigate: (view: AppView) => void;
  onEditExpense: (expense: Expense) => void;
}

export function AddExpenseView({
  expenses,
  onCreateExpense,
  onValidationError,
  onNavigate,
  onEditExpense,
}: AddExpenseViewProps) {
  const latestEntries = useMemo(() => {
    return [...expenses]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [expenses]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-8 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6">
        <div className="mb-5 border-b border-slate-800/80 pb-4">
          <h2 className="text-base font-semibold text-white">Log a New Expense</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Record transaction details in Indian Rupees (₹). Entries are saved automatically to your browser.
          </p>
        </div>

        <ExpenseForm
          submitLabel="Add Expense"
          onSubmit={onCreateExpense}
          onValidationError={onValidationError}
        />
      </div>

      {/* Latest Logged Panel */}
      <aside className="lg:col-span-4 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
          <div>
            <h3 className="text-sm font-semibold text-white">Recently Logged</h3>
            <p className="mt-0.5 text-xs text-slate-400">Click an entry to edit</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('expenses')}
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 transition-colors hover:text-violet-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            All
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {latestEntries.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            Entries you add will appear here for quick review.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {latestEntries.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onEditExpense(item)}
                className="w-full py-3 text-left transition-colors hover:bg-slate-800/35 rounded-lg px-2 -mx-2 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-slate-100 truncate">
                    {item.title}
                  </p>
                  <span className="font-mono-num text-sm font-semibold text-white tabular-nums shrink-0">
                    {formatINR(item.amount)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                  <CategoryLabel category={item.category} className="text-xs" />
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatDateDisplay(item.date)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
