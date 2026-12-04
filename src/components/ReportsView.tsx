import { useMemo, useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { CATEGORY_MAP, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../constants/categories';
import type { AppView, Expense } from '../types/expense';
import {
  formatINR,
  formatMonthLabel,
  getCurrentMonthKey,
  getMonthKey,
  getRecentMonthKeys,
} from '../utils/formatters';
import { CategoryDonutChart, type CategorySlice } from './CategoryDonutChart';
import { CategoryLabel } from './CategoryLabel';
import { MonthlyBarChart, type MonthlyBarDatum } from './MonthlyBarChart';

interface ReportsViewProps {
  expenses: Expense[];
  onNavigate: (view: AppView) => void;
  onExportSuccess: (count: number) => void;
}

export function ReportsView({
  expenses,
  onNavigate,
  onExportSuccess,
}: ReportsViewProps) {
  const availableMonths = useMemo(() => {
    const set = new Set<string>(getRecentMonthKeys(6));
    for (const exp of expenses) {
      set.add(getMonthKey(exp.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL');

  const periodExpenses = useMemo(() => {
    if (selectedPeriod === 'ALL') return expenses;
    return expenses.filter((e) => getMonthKey(e.date) === selectedPeriod);
  }, [expenses, selectedPeriod]);

  const summary = useMemo(() => {
    const total = periodExpenses.reduce((sum, e) => sum + e.amount, 0);
    const count = periodExpenses.length;
    const average = count > 0 ? total / count : 0;

    // Month-over-month comparison when a single month is selected (or current month vs previous)
    const targetMonth = selectedPeriod === 'ALL' ? getCurrentMonthKey() : selectedPeriod;
    const [y, m] = targetMonth.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const prevMonthKey = `${prevDate.getFullYear()}-${String(
      prevDate.getMonth() + 1
    ).padStart(2, '0')}`;

    const targetMonthTotal = expenses
      .filter((e) => getMonthKey(e.date) === targetMonth)
      .reduce((s, e) => s + e.amount, 0);
    const prevMonthTotal = expenses
      .filter((e) => getMonthKey(e.date) === prevMonthKey)
      .reduce((s, e) => s + e.amount, 0);

    const deltaPct =
      prevMonthTotal > 0
        ? ((targetMonthTotal - prevMonthTotal) / prevMonthTotal) * 100
        : null;

    return {
      total,
      count,
      average,
      targetMonth,
      prevMonthKey,
      targetMonthTotal,
      prevMonthTotal,
      deltaPct,
    };
  }, [expenses, periodExpenses, selectedPeriod]);

  const categorySlices: CategorySlice[] = useMemo(() => {
    return EXPENSE_CATEGORIES.map((cat) => {
      const items = periodExpenses.filter((e) => e.category === cat.name);
      const total = items.reduce((s, e) => s + e.amount, 0);
      return {
        category: cat.name,
        total,
        count: items.length,
        percentage: summary.total > 0 ? (total / summary.total) * 100 : 0,
      };
    }).sort((a, b) => b.total - a.total);
  }, [periodExpenses, summary.total]);

  const topCategory = categorySlices[0];

  const paymentBreakdown = useMemo(() => {
    return PAYMENT_METHODS.map((method) => {
      const items = periodExpenses.filter((e) => e.paymentMethod === method);
      const total = items.reduce((s, e) => s + e.amount, 0);
      return {
        method,
        total,
        count: items.length,
        percentage: summary.total > 0 ? (total / summary.total) * 100 : 0,
      };
    }).sort((a, b) => b.total - a.total);
  }, [periodExpenses, summary.total]);

  const monthlyBarData: MonthlyBarDatum[] = useMemo(() => {
    const keys = getRecentMonthKeys(6);
    return keys.map((monthKey) => {
      const matching = expenses.filter((e) => getMonthKey(e.date) === monthKey);
      return {
        monthKey,
        total: matching.reduce((sum, e) => sum + e.amount, 0),
        count: matching.length,
      };
    });
  }, [expenses]);

  const handleExportReport = () => {
    if (periodExpenses.length === 0) return;
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const headers = ['Title', 'Amount (INR)', 'Category', 'Date', 'Payment Method', 'Description'];
    const rows = periodExpenses.map((e) => [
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
    const suffix = selectedPeriod === 'ALL' ? 'all-time' : selectedPeriod;
    link.download = `spendwise-report-${suffix}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportSuccess(periodExpenses.length);
  };

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800/80 bg-[#10162B] px-6 py-16 text-center">
        <h2 className="text-lg font-semibold text-white">No data available for reports</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
          Add at least one expense to generate monthly spending summaries and category breakdown charts.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Report Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800/80 bg-[#10162B] px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-white">Spending Summary & Analytics</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Analyze category shares, monthly trends, and payment methods
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select report period"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="rounded-lg border border-slate-700/80 bg-[#0B1021] px-3.5 py-2 text-sm font-medium text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <option value="ALL" className="bg-[#10162B]">All Time</option>
            {availableMonths.map((monthKey) => (
              <option key={monthKey} value={monthKey} className="bg-[#10162B]">
                {formatMonthLabel(monthKey, 'long')}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportReport}
            disabled={periodExpenses.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Period Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <span className="text-xs font-medium text-slate-400">
            {selectedPeriod === 'ALL' ? 'Total Period Spend' : formatMonthLabel(selectedPeriod, 'long')}
          </span>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-white tabular-nums">
            {formatINR(summary.total)}
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {summary.count} {summary.count === 1 ? 'transaction' : 'transactions'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <span className="text-xs font-medium text-slate-400">Average Transaction</span>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-white tabular-nums">
            {formatINR(summary.average)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Mean spend per entry</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <span className="text-xs font-medium text-slate-400">Highest Category</span>
          <p className="mt-2 text-2xl font-semibold text-white truncate">
            {topCategory && topCategory.total > 0 ? topCategory.category : '—'}
          </p>
          <p className="mt-1 font-mono-num text-xs text-slate-400 tabular-nums">
            {topCategory && topCategory.total > 0
              ? `${formatINR(topCategory.total)} (${topCategory.percentage.toFixed(1)}%)`
              : 'No data in period'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#10162B] p-5">
          <span className="text-xs font-medium text-slate-400">Month-over-Month</span>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-white tabular-nums">
            {summary.deltaPct === null
              ? '—'
              : `${summary.deltaPct >= 0 ? '+' : ''}${summary.deltaPct.toFixed(1)}%`}
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {formatMonthLabel(summary.targetMonth, 'short')} vs{' '}
            {formatMonthLabel(summary.prevMonthKey, 'short')}
          </p>
        </div>
      </div>

      {/* Category Breakdown Donut & Table */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        <div className="xl:col-span-7 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6">
          <div className="mb-6">
            <h3 className="text-base font-semibold text-white">Category-Wise Breakdown</h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Hover segments or rows to inspect category share
            </p>
          </div>

          {summary.total > 0 ? (
            <CategoryDonutChart slices={categorySlices} totalAmount={summary.total} />
          ) : (
            <div className="py-12 text-center text-sm text-slate-400">
              No expenses recorded for {formatMonthLabel(selectedPeriod, 'long')}.
            </div>
          )}
        </div>

        {/* Category Performance Table */}
        <div className="xl:col-span-5 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">Category Ledger Summary</h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Detailed spend and transaction average per category
            </p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs font-medium text-slate-400">
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Count</th>
                  <th className="py-2.5 px-3 text-right">Avg</th>
                  <th className="py-2.5 pl-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {categorySlices.map((slice) => {
                  const avg = slice.count > 0 ? slice.total / slice.count : 0;
                  const meta = CATEGORY_MAP[slice.category];
                  return (
                    <tr key={slice.category} className={slice.count === 0 ? 'opacity-45' : undefined}>
                      <td className="py-3 pr-3">
                        <CategoryLabel category={slice.category} />
                        <div className="mt-1.5 h-1 w-full max-w-[110px] overflow-hidden rounded-full bg-[#0B1021]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${slice.percentage}%`,
                              backgroundColor: meta.color,
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-xs text-slate-300 tabular-nums">
                        {slice.count}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-xs text-slate-400 tabular-nums">
                        {formatINR(avg)}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono-num font-medium text-white tabular-nums">
                        {formatINR(slice.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 6-Month Comparison & Payment Methods */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-white">Monthly Spending Comparison</h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Click any month column to focus this report on that month
            </p>
          </div>
          <MonthlyBarChart
            data={monthlyBarData}
            selectedMonthKey={selectedPeriod === 'ALL' ? null : selectedPeriod}
            onSelectMonth={(monthKey) =>
              setSelectedPeriod((prev) => (prev === monthKey ? 'ALL' : monthKey))
            }
            height={235}
          />
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-800/80 bg-[#10162B] p-5 sm:p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-white">Payment Methods</h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Distribution by payment channel
            </p>
          </div>

          <div className="space-y-4">
            {paymentBreakdown.map((item) => (
              <div key={item.method} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-200">{item.method}</span>
                  <span className="font-mono-num text-xs text-slate-300 tabular-nums">
                    {formatINR(item.total)}{' '}
                    <span className="text-slate-500">({item.count})</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B1021]">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
