import { CATEGORY_MAP } from '../constants/categories';
import type { ExpenseCategory } from '../types/expense';

interface CategoryLabelProps {
  category: ExpenseCategory;
  className?: string;
}

export function CategoryLabel({ category, className = '' }: CategoryLabelProps) {
  const meta = CATEGORY_MAP[category];
  return (
    <span className={`inline-flex items-center gap-2 text-sm text-slate-200 whitespace-nowrap ${className}`}>
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      <span>{category}</span>
    </span>
  );
}
