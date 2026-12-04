import type { ExpenseCategory, PaymentMethod } from '../types/expense';

export interface CategoryMeta {
  name: ExpenseCategory;
  color: string;
  mutedBg: string;
  textColor: string;
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  {
    name: 'Food',
    color: '#8B5CF6',
    mutedBg: 'rgba(139, 92, 246, 0.14)',
    textColor: '#C4B5FD',
  },
  {
    name: 'Transport',
    color: '#38BDF8',
    mutedBg: 'rgba(56, 189, 248, 0.14)',
    textColor: '#7DD3FC',
  },
  {
    name: 'Shopping',
    color: '#F472B6',
    mutedBg: 'rgba(244, 114, 182, 0.14)',
    textColor: '#F9A8D4',
  },
  {
    name: 'Education',
    color: '#34D399',
    mutedBg: 'rgba(52, 211, 153, 0.14)',
    textColor: '#6EE7B7',
  },
  {
    name: 'Entertainment',
    color: '#FBBF24',
    mutedBg: 'rgba(251, 191, 36, 0.14)',
    textColor: '#FCD34D',
  },
  {
    name: 'Health',
    color: '#FB7185',
    mutedBg: 'rgba(251, 113, 133, 0.14)',
    textColor: '#FDA4AF',
  },
  {
    name: 'Others',
    color: '#94A3B8',
    mutedBg: 'rgba(148, 163, 184, 0.14)',
    textColor: '#CBD5E1',
  },
];

export const CATEGORY_MAP: Record<ExpenseCategory, CategoryMeta> = EXPENSE_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.name] = item;
    return acc;
  },
  {} as Record<ExpenseCategory, CategoryMeta>
);

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Cash',
  'Net Banking',
];
