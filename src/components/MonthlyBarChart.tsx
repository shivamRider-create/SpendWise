import { useState } from 'react';
import { formatCompactINR, formatINR, formatMonthLabel } from '../utils/formatters';

export interface MonthlyBarDatum {
  monthKey: string;
  total: number;
  count: number;
}

interface MonthlyBarChartProps {
  data: MonthlyBarDatum[];
  selectedMonthKey?: string | null;
  onSelectMonth?: (monthKey: string) => void;
  height?: number;
}

export function MonthlyBarChart({
  data,
  selectedMonthKey = null,
  onSelectMonth,
  height = 260,
}: MonthlyBarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxTotal = Math.max(...data.map((d) => d.total), 1000);
  // Nice rounded upper ceiling for Y-axis
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxTotal)));
  const niceMax = Math.ceil(maxTotal / magnitude) * magnitude;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(niceMax * ratio));

  const svgWidth = 680;
  const svgHeight = height;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;

  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const stepWidth = data.length > 0 ? plotWidth / data.length : plotWidth;
  const barWidth = Math.min(44, Math.max(18, stepWidth * 0.52));

  const activeIndex = hoveredIndex;
  const activeDatum = activeIndex !== null ? data[activeIndex] : null;

  return (
    <div className="relative w-full">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[420px] select-none"
          role="img"
          aria-label="Monthly expense bar chart"
        >
          <defs>
            <linearGradient id="spendwiseBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <linearGradient id="spendwiseBarActive" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines & Y-axis labels */}
          {ticks.map((tickVal) => {
            const ratio = niceMax > 0 ? tickVal / niceMax : 0;
            const y = padTop + plotHeight - ratio * plotHeight;
            return (
              <g key={tickVal}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  stroke="rgba(148, 163, 184, 0.12)"
                  strokeDasharray={tickVal === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94A3B8"
                  fontSize="11"
                  className="font-mono-num"
                >
                  {formatCompactINR(tickVal)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((datum, idx) => {
            const ratio = niceMax > 0 ? datum.total / niceMax : 0;
            const rawBarH = ratio * plotHeight;
            const barH = datum.total > 0 ? Math.max(4, rawBarH) : 0;
            const xCenter = padLeft + stepWidth * idx + stepWidth / 2;
            const x = xCenter - barWidth / 2;
            const y = padTop + plotHeight - barH;
            const isHovered = hoveredIndex === idx;
            const isSelected = selectedMonthKey === datum.monthKey;
            const isHighlighted = isHovered || isSelected;

            const monthShort = formatMonthLabel(datum.monthKey, 'short').split(' ')[0];

            return (
              <g
                key={datum.monthKey}
                className={onSelectMonth ? 'cursor-pointer' : undefined}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => onSelectMonth?.(datum.monthKey)}
              >
                {/* Transparent hover column target for effortless interaction */}
                <rect
                  x={padLeft + stepWidth * idx}
                  y={padTop}
                  width={stepWidth}
                  height={plotHeight + padBottom}
                  fill="transparent"
                />

                {/* Subtle column hover highlight */}
                {isHovered && (
                  <rect
                    x={padLeft + stepWidth * idx + 4}
                    y={padTop}
                    width={Math.max(0, stepWidth - 8)}
                    height={plotHeight}
                    rx={6}
                    fill="rgba(139, 92, 246, 0.06)"
                  />
                )}

                {/* Actual bar */}
                {barH > 0 ? (
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barH}
                    rx={5}
                    fill={
                      isHighlighted
                        ? 'url(#spendwiseBarActive)'
                        : 'url(#spendwiseBarGrad)'
                    }
                    opacity={
                      hoveredIndex !== null && !isHovered && !isSelected ? 0.55 : 1
                    }
                    style={{ transition: 'opacity 150ms ease, fill 150ms ease' }}
                  />
                ) : (
                  <rect
                    x={x}
                    y={padTop + plotHeight - 2}
                    width={barWidth}
                    height={2}
                    rx={1}
                    fill="rgba(148, 163, 184, 0.25)"
                  />
                )}

                {/* X-axis month label */}
                <text
                  x={xCenter}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fill={isHighlighted ? '#E2E8F0' : '#94A3B8'}
                  fontSize="11.5"
                  fontWeight={isHighlighted ? 600 : 400}
                >
                  {monthShort}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live readout bar below or top-right tooltip */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
        {activeDatum ? (
          <div className="flex items-center gap-3 text-slate-200">
            <span className="font-medium text-violet-300">
              {formatMonthLabel(activeDatum.monthKey, 'long')}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-mono-num font-semibold text-white">
              {formatINR(activeDatum.total)}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="tabular-nums text-slate-400">
              {activeDatum.count} {activeDatum.count === 1 ? 'transaction' : 'transactions'}
            </span>
          </div>
        ) : (
          <span>Hover over a month column to inspect total spending and count.</span>
        )}
        {onSelectMonth && (
          <span className="text-slate-500">Click a bar to filter by month</span>
        )}
      </div>
    </div>
  );
}
