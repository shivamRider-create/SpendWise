import { useMemo, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../constants/categories';
import type { Expense, ExpenseCategory, PaymentMethod } from '../types/expense';
import { formatDateDisplay, formatINR } from '../utils/formatters';
import { CategoryLabel } from './CategoryLabel';

export interface ExpenseFiltersState {
  search: string;
  category: 'All' | ExpenseCategory;
  paymentMethod: 'All' | PaymentMethod;
  startDate: string;
  endDate: string;
}

interface ExpensesViewProps {
  expenses: Expense[];
  filters: ExpenseFiltersState;
  onFiltersChange: (next: ExpenseFiltersState) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  onAddNew: () => void;
  onRestoreSamples: () => void;
  onExportSuccess: (count: number) => void;
}

type SortKey = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';

export function ExpensesView({
  expenses,
  filters,
  onFiltersChange,
  onEditExpense,
  onDeleteExpense,
  onAddNew,
  onRestoreSamples,
  onExportSuccess,
}: ExpensesViewProps) {
  const [sortBy, setSortBy] = useState<SortKey>('date_desc');

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'All' ||
    filters.paymentMethod !== 'All' ||
    filters.startDate !== '' ||
    filters.endDate !== '';

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const list = expenses.filter((exp) => {
      if (query) {
        const matchesTitle = exp.title.toLowerCase().includes(query);
        const matchesDesc = exp.description.toLowerCase().includes(query);
        const matchesCat = exp.category.toLowerCase().includes(query);
        const matchesMethod = exp.paymentMethod.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesCat && !matchesMethod) {
          return false;
        }
      }
      if (filters.category !== 'All' && exp.category !== filters.category) {
        return false;
      }
      if (filters.paymentMethod !== 'All' && exp.paymentMethod !== filters.paymentMethod) {
        return false;
      }
      if (filters.startDate && exp.date < filters.startDate) {
        return false;
      }
      if (filters.endDate && exp.date > filters.endDate) {
        return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return a.date.localeCompare(b.date);
        case 'amount_desc':
          return b.amount - a.amount;
        case 'amount_asc':
          return a.amount - b.amount;
        case 'date_desc':
        default: {
          const cmp = b.date.localeCompare(a.date);
          return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
        }
      }
    });
  }, [expenses, filters, sortBy]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  const resetFilters = () => {
    onFiltersChange({
      search: '',
      category: 'All',
      paymentMethod: 'All',
      startDate: '',
      endDate: '',
    });
  };

  const handleExportCSV = () => {
    if (filteredExpenses.length === 0) return;
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const headers = ['Title', 'Amount (INR)', 'Category', 'Date', 'Payment Method', 'Description'];
    const rows = filteredExpenses.map((e) => [
      escapeCell(e.title),
      String(e.amount),
      escapeCell(e.category),
      e.date,
      escapeCell(e.paymentMethod),
      escapeCell(e.description),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `spendwise-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportSuccess(filteredExpenses.length);
  };

  const inputClass =
    'w-full rounded-lg border border-slate-700/80 bg-[#0B1021] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors hover:border-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500';

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800/80 bg-[#10162B] px-6 py-16 text-center">
        <h2 className="text-lg font-semibold text-white">Your expense ledger is empty</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
          Add an expense manually or load sample Indian Rupee transactions to explore filtering and reporting.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Expense
          </button>
          <button
            type="button"
            onClick={onRestoreSamples}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Load Sample Transactions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Search & Filters Panel */}
      <section className="rounded-xl border border-slate-800/80 bg-[#10162B] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {/* Search */}
          <div className="sm:col-span-2">
            <label htmlFor="expense-search" className="block text-xs font-medium text-slate-400 mb-1.5">
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="expense-search"
                type="text"
                value={filters.search}
                onChange={(e) =>
                  onFiltersChange({ ...filters, search: e.target.value })
                }
                placeholder="Search title, notes, or method..."
                className={`${inputClass} pl-9 pr-8`}
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, search: '' })}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-slate-400 mb-1.5">
              Category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  category: e.target.value as 'All' | ExpenseCategory,
                })
              }
              className={inputClass}
            >
              <option value="All" className="bg-[#10162B]">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name} className="bg-[#10162B]">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Filter */}
          <div>
            <label htmlFor="filter-payment" className="block text-xs font-medium text-slate-400 mb-1.5">
              Payment Method
            </label>
            <select
              id="filter-payment"
              value={filters.paymentMethod}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  paymentMethod: e.target.value as 'All' | PaymentMethod,
                })
              }
              className={inputClass}
            >
              <option value="All" className="bg-[#10162B]">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m} className="bg-[#10162B]">
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label htmlFor="filter-start-date" className="block text-xs font-medium text-slate-400 mb-1.5">
              From Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                onFiltersChange({ ...filters, startDate: e.target.value })
              }
              className={`${inputClass} font-mono-num tabular-nums`}
            />
          </div>

          {/* End Date */}
          <div>
            <label htmlFor="filter-end-date" className="block text-xs font-medium text-slate-400 mb-1.5">
              To Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                onFiltersChange({ ...filters, endDate: e.target.value })
              }
              className={`${inputClass} font-mono-num tabular-nums`}
            />
          </div>
        </div>

        {/* Filter summary & controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="tabular-nums">
              Showing <strong className="font-semibold text-white">{filteredExpenses.length}</strong> of{' '}
              <span className="tabular-nums">{expenses.length}</span> transactions
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>
              Total:{' '}
              <strong className="font-mono-num font-semibold text-violet-300 tabular-nums">
                {formatINR(filteredTotal)}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear Filters
              </button>
            )}

            <select
              aria-label="Sort expenses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-lg border border-slate-700/80 bg-[#0B1021] px-3 py-1.5 text-xs font-medium text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              <option value="date_desc" className="bg-[#10162B]">Sort: Newest First</option>
              <option value="date_asc" className="bg-[#10162B]">Sort: Oldest First</option>
              <option value="amount_desc" className="bg-[#10162B]">Sort: Highest Amount</option>
              <option value="amount_asc" className="bg-[#10162B]">Sort: Lowest Amount</option>
            </select>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filteredExpenses.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </section>

      {/* Expenses Table / Empty Filtered State */}
      {filteredExpenses.length === 0 ? (
        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-white">No matching expenses found</h3>
          <p className="mt-1 text-sm text-slate-400">
            Try adjusting your search query, category, or date range filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <section className="rounded-xl border border-slate-800/80 bg-[#10162B] overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-[#0D1326] text-xs font-medium text-slate-400">
                  <th className="py-3.5 pl-6 pr-4">Title & Description</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Payment Method</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filteredExpenses.map((expense) => (
                  <tr
                    key={expense.id}
                    className="transition-colors hover:bg-slate-800/35"
                  >
                    <td className="py-3.5 pl-6 pr-4 max-w-sm">
                      <p className="font-medium text-slate-100">{expense.title}</p>
                      {expense.description ? (
                        <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
                          {expense.description}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-slate-600">No description</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <CategoryLabel category={expense.category} />
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      {formatDateDisplay(expense.date)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {expense.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-white tabular-nums whitespace-nowrap">
                      {formatINR(expense.amount)}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditExpense(expense)}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-violet-300 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(expense)}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="divide-y divide-slate-800/70 md:hidden">
            {filteredExpenses.map((expense) => (
              <div key={expense.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{expense.title}</p>
                    {expense.description && (
                      <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                        {expense.description}
                      </p>
                    )}
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-white tabular-nums shrink-0">
                    {formatINR(expense.amount)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <CategoryLabel category={expense.category} className="text-xs" />
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDateDisplay(expense.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{expense.paymentMethod}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditExpense(expense)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-violet-300 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(expense)}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
