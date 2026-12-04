import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  IndianRupee,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../constants/categories';
import type { AppView, Expense } from '../types/expense';
import {
  formatDateDisplay,
  formatINR,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  getRecentMonthKeys,
} from '../utils/formatters';
import { CategoryLabel } from './CategoryLabel';
import { MonthlyBarChart, type MonthlyBarDatum } from './MonthlyBarChart';

interface DashboardViewProps {
  expenses: Expense[];
  onNavigate: (view: AppView) => void;
  onInspectMonth: (monthKey: string) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  onRestoreSamples: () => void;
}

export function DashboardView({
  expenses,
  onNavigate,
  onInspectMonth,
  onEditExpense,
  onDeleteExpense,
  onRestoreSamples,
}: DashboardViewProps) {
  const [chartMonths, setChartMonths] = useState<6 | 12>(6);

  const currentMonthKey = getCurrentMonthKey();

  const stats = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const currentMonthList = expenses.filter(
      (e) => getMonthKey(e.date) === currentMonthKey
    );
    const monthlyExpenses = currentMonthList.reduce((sum, e) => sum + e.amount, 0);
    const totalTransactions = expenses.length;
    const monthlyTransactions = currentMonthList.length;
    const averageExpense = totalTransactions > 0 ? totalExpenses / totalTransactions : 0;

    // Top category overall
    const byCategory = new Map<string, number>();
    for (const exp of expenses) {
      byCategory.set(exp.category, (byCategory.get(exp.category) ?? 0) + exp.amount);
    }
    let topCategoryName = '—';
    let topCategoryTotal = 0;
    for (const [cat, total] of byCategory.entries()) {
      if (total > topCategoryTotal) {
        topCategoryTotal = total;
        topCategoryName = cat;
      }
    }

    return {
      totalExpenses,
      monthlyExpenses,
      totalTransactions,
      monthlyTransactions,
      averageExpense,
      topCategoryName,
      topCategoryTotal,
    };
  }, [expenses, currentMonthKey]);

  const monthlyChartData: MonthlyBarDatum[] = useMemo(() => {
    const keys = getRecentMonthKeys(chartMonths);
    return keys.map((monthKey) => {
      const matching = expenses.filter((e) => getMonthKey(e.date) === monthKey);
      return {
        monthKey,
        total: matching.reduce((sum, e) => sum + e.amount, 0),
        count: matching.length,
      };
    });
  }, [expenses, chartMonths]);

  const topCategoriesThisMonth = useMemo(() => {
    const currentList = expenses.filter((e) => getMonthKey(e.date) === currentMonthKey);
    const source = currentList.length > 0 ? currentList : expenses;
    const sourceTotal = source.reduce((s, e) => s + e.amount, 0);

    return EXPENSE_CATEGORIES.map((cat) => {
      const catExpenses = source.filter((e) => e.category === cat.name);
      const total = catExpenses.reduce((s, e) => s + e.amount, 0);
      return {
        ...cat,
        total,
        count: catExpenses.length,
        percentage: sourceTotal > 0 ? (total / sourceTotal) * 100 : 0,
      };
    })
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [expenses, currentMonthKey]);

  const recentTransactions = useMemo(() => {
    return [...expenses]
      .sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 6);
  }, [expenses]);

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800/80 bg-[#10162B] px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600/15 text-violet-400">
          <ReceiptText className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-white">No expenses recorded yet</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
          Start tracking your daily spending in Indian Rupees to view monthly charts, category breakdowns, and recent activity.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('add')}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add First Expense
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
    <div className="space-y-6">
      {/* KPI Metrics Strip */}
      <section aria-label="Financial summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Total Expenses</span>
            <IndianRupee className="h-4 w-4 text-violet-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono-num text-2xl font-semibold text-white tabular-nums">
            {formatINR(stats.totalExpenses)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Across all recorded periods
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Monthly Expenses</span>
            <CalendarDays className="h-4 w-4 text-violet-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono-num text-2xl font-semibold text-white tabular-nums">
            {formatINR(stats.monthlyExpenses)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
            {formatMonthLabel(currentMonthKey, 'long')} · {stats.monthlyTransactions}{' '}
            {stats.monthlyTransactions === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Transactions</span>
            <ReceiptText className="h-4 w-4 text-violet-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono-num text-2xl font-semibold text-white tabular-nums">
            {stats.totalTransactions}
          </p>
          <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
            Avg {formatINR(stats.averageExpense)} per entry
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Top Category</span>
            <TrendingUp className="h-4 w-4 text-violet-400" aria-hidden="true" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-white truncate">
            {stats.topCategoryName}
          </p>
          <p className="mt-1.5 font-mono-num text-xs text-slate-400 tabular-nums">
            {formatINR(stats.topCategoryTotal)} total spend
          </p>
        </div>
      </section>

      {/* Chart + Category Breakdown Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Monthly Expense Chart */}
        <div className="lg:col-span-8 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6 flex flex-col">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">Monthly Expense Trend</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Spending distribution over the past {chartMonths} months
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1021] p-1">
              <button
                type="button"
                onClick={() => setChartMonths(6)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMonths === 6
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                6 Months
              </button>
              <button
                type="button"
                onClick={() => setChartMonths(12)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMonths === 12
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                12 Months
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-end">
            <MonthlyBarChart
              data={monthlyChartData}
              onSelectMonth={onInspectMonth}
              height={250}
            />
          </div>
        </div>

        {/* Category Snapshot */}
        <div className="lg:col-span-4 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6 flex flex-col">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">Category Allocation</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {stats.monthlyTransactions > 0
                  ? formatMonthLabel(currentMonthKey, 'long')
                  : 'All recorded months'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 transition-colors hover:text-violet-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full Report
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 space-y-4">
            {topCategoriesThisMonth.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <CategoryLabel category={item.name} />
                  <div className="flex items-center gap-2 font-mono-num text-xs tabular-nums">
                    <span className="text-slate-400">{item.percentage.toFixed(0)}%</span>
                    <span className="font-medium text-slate-100">{formatINR(item.total)}</span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B1021]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, item.percentage)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="rounded-xl border border-slate-800/80 bg-[#10162B]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Transactions</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Latest 6 entries across your ledger
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('expenses')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All Expenses
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs font-medium text-slate-400">
                <th className="py-3 pl-6 pr-4">Expense</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {recentTransactions.map((expense) => (
                <tr
                  key={expense.id}
                  className="transition-colors hover:bg-slate-800/35"
                >
                  <td className="py-3.5 pl-6 pr-4">
                    <p className="font-medium text-slate-100">{expense.title}</p>
                    {expense.description && (
                      <p className="mt-0.5 text-xs text-slate-400 line-clamp-1 max-w-xs">
                        {expense.description}
                      </p>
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
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        aria-label={`Edit ${expense.title}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-violet-300 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(expense)}
                        aria-label={`Delete ${expense.title}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile list */}
        <div className="divide-y divide-slate-800/70 md:hidden">
          {recentTransactions.map((expense) => (
            <div key={expense.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-100 truncate">
                    {expense.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <CategoryLabel category={expense.category} className="text-xs" />
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDateDisplay(expense.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{expense.paymentMethod}</span>
                  </div>
                </div>
                <span className="font-mono-num text-sm font-semibold text-white tabular-nums shrink-0">
                  {formatINR(expense.amount)}
                </span>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onEditExpense(expense)}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-violet-300 cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteExpense(expense)}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
