import { useState } from 'react';
import { CATEGORY_MAP } from '../constants/categories';
import type { ExpenseCategory } from '../types/expense';
import { formatINR } from '../utils/formatters';

export interface CategorySlice {
  category: ExpenseCategory;
  total: number;
  count: number;
  percentage: number;
}

interface CategoryDonutChartProps {
  slices: CategorySlice[];
  totalAmount: number;
}

export function CategoryDonutChart({ slices, totalAmount }: CategoryDonutChartProps) {
  const [hoveredCategory, setHoveredCategory] = useState<ExpenseCategory | null>(null);

  const nonZeroSlices = slices.filter((s) => s.total > 0);
  const size = 220;
  const center = size / 2;
  const radius = 80;
  const strokeWidth = 26;
  const circumference = 2 * Math.PI * radius;

  const activeSlice =
    hoveredCategory !== null
      ? nonZeroSlices.find((s) => s.category === hoveredCategory) ?? null
      : null;

  let cumulativePercent = 0;

  return (
    <div className="flex flex-col md:flex-row items-center gap-8">
      <div className="relative shrink-0">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 select-none"
          role="img"
          aria-label="Category expense breakdown chart"
        >
          {/* Base track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="#1A223D"
            strokeWidth={strokeWidth}
          />

          {nonZeroSlices.map((slice) => {
            const pct = totalAmount > 0 ? slice.total / totalAmount : 0;
            const dashLength = pct * circumference;
            const dashOffset = -cumulativePercent * circumference;
            cumulativePercent += pct;

            const isHovered = hoveredCategory === slice.category;
            const isDimmed = hoveredCategory !== null && !isHovered;
            const meta = CATEGORY_MAP[slice.category];

            return (
              <circle
                key={slice.category}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={meta.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${Math.max(0, dashLength - 2)} ${circumference}`}
                strokeDashoffset={dashOffset}
                opacity={isDimmed ? 0.35 : 1}
                className="cursor-pointer"
                style={{ transition: 'opacity 150ms ease, stroke-width 150ms ease' }}
                onMouseEnter={() => setHoveredCategory(slice.category)}
                onMouseLeave={() => setHoveredCategory(null)}
              />
            );
          })}
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="text-xs font-medium text-slate-400 truncate max-w-[120px]">
            {activeSlice ? activeSlice.category : 'Total Spent'}
          </span>
          <span className="mt-1 font-mono-num text-lg font-semibold text-white tabular-nums">
            {formatINR(activeSlice ? activeSlice.total : totalAmount)}
          </span>
          {activeSlice && (
            <span className="mt-0.5 text-xs font-mono-num text-violet-300 tabular-nums">
              {activeSlice.percentage.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      {/* Legend List */}
      <div className="w-full flex-1 space-y-2.5">
        {slices.map((slice) => {
          const meta = CATEGORY_MAP[slice.category];
          const isHovered = hoveredCategory === slice.category;
          const hasData = slice.total > 0;
          return (
            <div
              key={slice.category}
              onMouseEnter={() => hasData && setHoveredCategory(slice.category)}
              onMouseLeave={() => setHoveredCategory(null)}
              className={`flex items-center justify-between gap-4 rounded-lg px-3 py-2 transition-colors ${
                isHovered ? 'bg-slate-800/70' : 'hover:bg-slate-800/40'
              } ${hasData ? 'cursor-pointer' : 'opacity-50'}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span className="text-sm font-medium text-slate-200 truncate">
                  {slice.category}
                </span>
                <span className="text-xs text-slate-500 tabular-nums shrink-0">
                  ({slice.count})
                </span>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono-num text-xs text-slate-400 tabular-nums w-12 text-right">
                  {slice.percentage.toFixed(1)}%
                </span>
                <span className="font-mono-num text-sm font-medium text-slate-100 tabular-nums min-w-[84px] text-right">
                  {formatINR(slice.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
