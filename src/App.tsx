import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  LayoutDashboard,
  ListOrdered,
  Menu,
  Plus,
  PlusCircle,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { AddExpenseView } from './components/AddExpenseView';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { DashboardView } from './components/DashboardView';
import { EditExpenseModal } from './components/EditExpenseModal';
import { ExpensesView, type ExpenseFiltersState } from './components/ExpensesView';
import { ReportsView } from './components/ReportsView';
import { ToastContainer } from './components/ToastContainer';
import type {
  AppView,
  Expense,
  ExpenseCategory,
  PaymentMethod,
  ToastMessage,
} from './types/expense';
import { formatINR, formatMonthLabel, getCurrentMonthKey, getMonthKey } from './utils/formatters';
import {
  loadExpenses,
  resetToSampleExpenses,
  saveExpenses,
} from './utils/storage';

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: ListOrdered },
  { id: 'add', label: 'Add Expense', icon: PlusCircle },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  expenses: 'Expenses',
  add: 'Add Expense',
  reports: 'Reports',
};

const DEFAULT_FILTERS: ExpenseFiltersState = {
  search: '',
  category: 'All',
  paymentMethod: 'All',
  startDate: '',
  endDate: '',
};

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [filters, setFilters] = useState<ExpenseFiltersState>(DEFAULT_FILTERS);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: 'success' | 'error', title: string, message: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const handleCreateExpense = (data: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    paymentMethod: PaymentMethod;
    description: string;
  }) => {
    const nowIso = new Date().toISOString();
    const newExpense: Expense = {
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...data,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setExpenses((prev) => [newExpense, ...prev]);
    pushToast(
      'success',
      'Expense Added',
      `${newExpense.title} (${formatINR(newExpense.amount)}) has been saved.`
    );
  };

  const handleUpdateExpense = (
    id: string,
    data: {
      title: string;
      amount: number;
      category: ExpenseCategory;
      date: string;
      paymentMethod: PaymentMethod;
      description: string;
    }
  ) => {
    const nowIso = new Date().toISOString();
    setExpenses((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...data, updatedAt: nowIso } : item
      )
    );
    setEditingExpense(null);
    pushToast(
      'success',
      'Expense Updated',
      `Updated ${data.title} (${formatINR(data.amount)}).`
    );
  };

  const handleConfirmDelete = (id: string) => {
    const target = expenses.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setDeletingExpense(null);
    if (target) {
      pushToast(
        'success',
        'Expense Deleted',
        `Removed ${target.title} (${formatINR(target.amount)}).`
      );
    }
  };

  const handleRestoreSamples = () => {
    const restored = resetToSampleExpenses();
    setExpenses(restored);
    setFilters(DEFAULT_FILTERS);
    pushToast(
      'success',
      'Sample Data Loaded',
      `Restored ${restored.length} sample transactions in INR.`
    );
  };

  const handleInspectMonth = (monthKey: string) => {
    const [y, m] = monthKey.split('-').map(Number);
    if (!y || !m) return;
    const lastDay = new Date(y, m, 0).getDate();
    const startDate = `${monthKey}-01`;
    const endDate = `${monthKey}-${String(lastDay).padStart(2, '0')}`;
    setFilters({
      ...DEFAULT_FILTERS,
      startDate,
      endDate,
    });
    setActiveView('expenses');
    pushToast(
      'success',
      'Filtered by Month',
      `Showing expenses for ${formatMonthLabel(monthKey, 'long')}.`
    );
  };

  const handleValidationError = (message: string) => {
    pushToast('error', 'Check Form Fields', message);
  };

  const handleExportSuccess = (count: number) => {
    pushToast(
      'success',
      'CSV Exported',
      `Downloaded ${count} ${count === 1 ? 'transaction' : 'transactions'} to CSV.`
    );
  };

  const currentMonthTotal = useMemo(() => {
    const currentKey = getCurrentMonthKey();
    return expenses
      .filter((e) => getMonthKey(e.date) === currentKey)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0D1224] border-r border-slate-800/80 px-4 py-5">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg cursor-pointer"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white">
              <Wallet className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              SpendWise
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-violet-600/15 text-violet-200 border border-violet-500/30'
                    : 'text-slate-400 border border-transparent hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-violet-400' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Summary & Sample Reset */}
      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        <div className="px-2">
          <p className="text-xs text-slate-400">This Month</p>
          <p className="mt-1 font-mono-num text-base font-semibold text-white tabular-nums">
            {formatINR(currentMonthTotal)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {expenses.length} total {expenses.length === 1 ? 'entry' : 'entries'} saved
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestoreSamples}
          className="flex w-full items-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Reset Sample Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090D1A] text-slate-100 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#090D1A]/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-800 p-2 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                SpendWise
              </span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                {VIEW_TITLES[activeView]}
              </h1>
            </div>
          </div>

          <div className="shrink-0">
            {activeView !== 'add' ? (
              <button
                type="button"
                onClick={() => handleNavigate('add')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Expense</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('expenses')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ListOrdered className="h-4 w-4" />
                <span>View Expenses</span>
              </button>
            )}
          </div>
        </header>

        {/* Viewport Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeView === 'dashboard' && (
            <DashboardView
              expenses={expenses}
              onNavigate={handleNavigate}
              onInspectMonth={handleInspectMonth}
              onEditExpense={setEditingExpense}
              onDeleteExpense={setDeletingExpense}
              onRestoreSamples={handleRestoreSamples}
            />
          )}

          {activeView === 'expenses' && (
            <ExpensesView
              expenses={expenses}
              filters={filters}
              onFiltersChange={setFilters}
              onEditExpense={setEditingExpense}
              onDeleteExpense={setDeletingExpense}
              onAddNew={() => handleNavigate('add')}
              onRestoreSamples={handleRestoreSamples}
              onExportSuccess={handleExportSuccess}
            />
          )}

          {activeView === 'add' && (
            <AddExpenseView
              expenses={expenses}
              onCreateExpense={handleCreateExpense}
              onValidationError={handleValidationError}
              onNavigate={handleNavigate}
              onEditExpense={setEditingExpense}
            />
          )}

          {activeView === 'reports' && (
            <ReportsView
              expenses={expenses}
              onNavigate={handleNavigate}
              onExportSuccess={handleExportSuccess}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-[#090D1A] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1.5 text-center text-xs sm:flex-row sm:text-left">
            <p className="text-slate-400">
              SpendWise – Expense Tracker | Git Workflow Demonstration
            </p>
            <p className="text-slate-500 tabular-nums">
              &copy; 2026
            </p>
          </div>
        </footer>
      </div>

      {/* Edit & Delete Modals */}
      <EditExpenseModal
        expense={editingExpense}
        onSave={handleUpdateExpense}
        onClose={() => setEditingExpense(null)}
        onValidationError={handleValidationError}
      />

      <ConfirmDeleteModal
        expense={deletingExpense}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingExpense(null)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
