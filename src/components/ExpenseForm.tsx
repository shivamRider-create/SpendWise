import { useState, type FormEvent } from 'react';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../constants/categories';
import type { Expense, ExpenseCategory, ExpenseFormData, PaymentMethod } from '../types/expense';
import { getTodayISO } from '../utils/formatters';

interface ExpenseFormProps {
  initialExpense?: Expense | null;
  submitLabel: string;
  onSubmit: (data: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    paymentMethod: PaymentMethod;
    description: string;
  }) => void;
  onCancel?: () => void;
  onValidationError?: (message: string) => void;
}

interface FieldErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
  paymentMethod?: string;
  description?: string;
}

export function ExpenseForm({
  initialExpense = null,
  submitLabel,
  onSubmit,
  onCancel,
  onValidationError,
}: ExpenseFormProps) {
  const [form, setForm] = useState<ExpenseFormData>(() => ({
    title: initialExpense?.title ?? '',
    amount: initialExpense ? String(initialExpense.amount) : '',
    category: initialExpense?.category ?? 'Food',
    date: initialExpense?.date ?? getTodayISO(),
    paymentMethod: initialExpense?.paymentMethod ?? 'UPI',
    description: initialExpense?.description ?? '',
  }));

  const [errors, setErrors] = useState<FieldErrors>({});

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};
    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter an expense title.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    } else if (trimmedTitle.length > 80) {
      nextErrors.title = 'Title cannot exceed 80 characters.';
    }

    const parsedAmount = Number(form.amount);
    if (!form.amount.trim()) {
      nextErrors.amount = 'Please enter an amount in ₹.';
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than ₹0.';
    } else if (parsedAmount > 10000000) {
      nextErrors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }

    if (!form.date) {
      nextErrors.date = 'Please select a valid date.';
    } else {
      const year = Number(form.date.split('-')[0]);
      if (year < 2000 || year > 2099) {
        nextErrors.date = 'Enter a date between year 2000 and 2099.';
      }
    }

    if (!EXPENSE_CATEGORIES.some((c) => c.name === form.category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    if (!PAYMENT_METHODS.includes(form.paymentMethod)) {
      nextErrors.paymentMethod = 'Please choose a valid payment method.';
    }

    if (form.description.trim().length > 250) {
      nextErrors.description = 'Description cannot exceed 250 characters.';
    }

    return nextErrors;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstMsg = Object.values(validationErrors)[0] ?? 'Please check the form fields.';
      onValidationError?.(firstMsg);
      return;
    }

    const roundedAmount = Math.round(Number(form.amount) * 100) / 100;

    onSubmit({
      title: form.title.trim(),
      amount: roundedAmount,
      category: form.category,
      date: form.date,
      paymentMethod: form.paymentMethod,
      description: form.description.trim(),
    });

    if (!initialExpense) {
      setForm({
        title: '',
        amount: '',
        category: 'Food',
        date: getTodayISO(),
        paymentMethod: 'UPI',
        description: '',
      });
      setErrors({});
    }
  };

  const handleReset = () => {
    setForm({
      title: initialExpense?.title ?? '',
      amount: initialExpense ? String(initialExpense.amount) : '',
      category: initialExpense?.category ?? 'Food',
      date: initialExpense?.date ?? getTodayISO(),
      paymentMethod: initialExpense?.paymentMethod ?? 'UPI',
      description: initialExpense?.description ?? '',
    });
    setErrors({});
  };

  const inputBaseClass =
    'w-full rounded-lg border bg-[#0B1021] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Expense Title */}
        <div className="sm:col-span-2">
          <label htmlFor="expense-title" className="block text-sm font-medium text-slate-200 mb-1.5">
            Expense Title <span className="text-rose-400">*</span>
          </label>
          <input
            id="expense-title"
            type="text"
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }));
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g. BigBasket Groceries, Metro Card Top-up"
            maxLength={80}
            className={`${inputBaseClass} ${
              errors.title ? 'border-rose-500/80' : 'border-slate-700/80 hover:border-slate-600'
            }`}
          />
          {errors.title && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        {/* Amount in INR */}
        <div>
          <label htmlFor="expense-amount" className="block text-sm font-medium text-slate-200 mb-1.5">
            Amount (₹ INR) <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-num text-sm font-medium text-slate-400">
              ₹
            </span>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              value={form.amount}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, amount: e.target.value }));
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
              }}
              placeholder="0.00"
              className={`${inputBaseClass} pl-8 font-mono-num tabular-nums ${
                errors.amount ? 'border-rose-500/80' : 'border-slate-700/80 hover:border-slate-600'
              }`}
            />
          </div>
          {errors.amount && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {errors.amount}
            </p>
          )}
        </div>

        {/* Date */}
        <div>
          <label htmlFor="expense-date" className="block text-sm font-medium text-slate-200 mb-1.5">
            Date <span className="text-rose-400">*</span>
          </label>
          <input
            id="expense-date"
            type="date"
            value={form.date}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, date: e.target.value }));
              if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            className={`${inputBaseClass} font-mono-num tabular-nums ${
              errors.date ? 'border-rose-500/80' : 'border-slate-700/80 hover:border-slate-600'
            }`}
          />
          {errors.date && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {errors.date}
            </p>
          )}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="expense-category" className="block text-sm font-medium text-slate-200 mb-1.5">
            Category <span className="text-rose-400">*</span>
          </label>
          <select
            id="expense-category"
            value={form.category}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, category: e.target.value as ExpenseCategory }));
              if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
            }}
            className={`${inputBaseClass} ${
              errors.category ? 'border-rose-500/80' : 'border-slate-700/80 hover:border-slate-600'
            }`}
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name} className="bg-[#10162B] text-slate-100">
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {errors.category}
            </p>
          )}
        </div>

        {/* Payment Method */}
        <div>
          <label htmlFor="expense-payment" className="block text-sm font-medium text-slate-200 mb-1.5">
            Payment Method <span className="text-rose-400">*</span>
          </label>
          <select
            id="expense-payment"
            value={form.paymentMethod}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                paymentMethod: e.target.value as PaymentMethod,
              }));
              if (errors.paymentMethod)
                setErrors((prev) => ({ ...prev, paymentMethod: undefined }));
            }}
            className={`${inputBaseClass} ${
              errors.paymentMethod
                ? 'border-rose-500/80'
                : 'border-slate-700/80 hover:border-slate-600'
            }`}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method} className="bg-[#10162B] text-slate-100">
                {method}
              </option>
            ))}
          </select>
          {errors.paymentMethod && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {errors.paymentMethod}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="expense-description" className="block text-sm font-medium text-slate-200">
              Description <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <span className="text-xs text-slate-500 tabular-nums">
              {form.description.length}/250
            </span>
          </div>
          <textarea
            id="expense-description"
            rows={3}
            maxLength={250}
            value={form.description}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, description: e.target.value }));
              if (errors.description)
                setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="Add notes, merchant details, or bill reference..."
            className={`${inputBaseClass} resize-none ${
              errors.description
                ? 'border-rose-500/80'
                : 'border-slate-700/80 hover:border-slate-600'
            }`}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {errors.description}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800/80 pt-5">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-700/80 bg-transparent px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cancel
          </button>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-700/80 bg-transparent px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset Form
          </button>
        )}
        <button
          type="submit"
          className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
