import { useState } from 'react';
import { formatINR } from '../store/erpStore';
import type { MisSeriesPoint } from '../types/erp';

interface MisChartProps {
  series: MisSeriesPoint[];
  variant?: 'line' | 'bar';
  showExpenses?: boolean;
}

export default function MisChart({
  series,
  variant = 'line',
  showExpenses = false,
}: MisChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 560;
  const height = 200;
  const padLeft = 40;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = 50000;
  const yTicks = [0, 10000, 20000, 30000, 40000, 50000];

  const getX = (idx: number): number => {
    if (series.length <= 1) return padLeft;
    return padLeft + (idx / (series.length - 1)) * chartW;
  };
  const getY = (val: number): number => {
    const clamped = Math.max(0, Math.min(maxVal, val));
    return padTop + chartH - (clamped / maxVal) * chartH;
  };

  const salesPoints = series.map((pt, i) => `${getX(i)},${getY(pt.sales)}`).join(' ');
  const purchasesPoints = series.map((pt, i) => `${getX(i)},${getY(pt.purchases)}`).join(' ');
  const expensesPoints = series
    .map((pt, i) => `${getX(i)},${getY(pt.expenses || 0)}`)
    .join(' ');

  const salesArea = series.length
    ? `M ${getX(0)},${padTop + chartH} L ${series
        .map((pt, i) => `${getX(i)},${getY(pt.sales)}`)
        .join(' L ')} L ${getX(series.length - 1)},${padTop + chartH} Z`
    : '';

  const purchasesArea = series.length
    ? `M ${getX(0)},${padTop + chartH} L ${series
        .map((pt, i) => `${getX(i)},${getY(pt.purchases)}`)
        .join(' L ')} L ${getX(series.length - 1)},${padTop + chartH} Z`
    : '';

  const xLabelIndices = [0, 3, 6, 9, 13];
  const slotW = series.length > 0 ? chartW / series.length : 30;
  const barW = Math.max(5, Math.min(11, slotW * 0.34));

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible touch-manipulation"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="purchasesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px]"
              >
                {tick === 0 ? '0' : `${tick / 1000}K`}
              </text>
            </g>
          );
        })}

        {variant === 'bar' ? (
          <>
            {series.map((pt, idx) => {
              const centerX = padLeft + idx * slotW + slotW / 2;
              const sY = getY(pt.sales);
              const pY = getY(pt.purchases);
              const sH = padTop + chartH - sY;
              const pH = padTop + chartH - pY;
              const isHovered = hoverIdx === idx;
              return (
                <g key={pt.label}>
                  {isHovered && (
                    <rect
                      x={centerX - slotW / 2}
                      y={padTop}
                      width={slotW}
                      height={chartH}
                      rx={4}
                      fill="#eff6ff"
                    />
                  )}
                  <rect
                    x={centerX - barW - 1.5}
                    y={sY}
                    width={barW}
                    height={Math.max(2, sH)}
                    rx={3}
                    fill="#2563eb"
                    className="animate-bar-grow"
                    style={{ animationDelay: `${idx * 35}ms` }}
                  />
                  <rect
                    x={centerX + 1.5}
                    y={pY}
                    width={barW}
                    height={Math.max(2, pH)}
                    rx={3}
                    fill="#10b981"
                    className="animate-bar-grow"
                    style={{ animationDelay: `${idx * 35 + 60}ms` }}
                  />
                  <rect
                    x={centerX - slotW / 2}
                    y={padTop}
                    width={slotW}
                    height={chartH}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverIdx(idx)}
                    onClick={() => setHoverIdx(hoverIdx === idx ? null : idx)}
                  />
                </g>
              );
            })}
          </>
        ) : (
          <>
            {salesArea && <path d={salesArea} fill="url(#salesFill)" className="animate-area-fade" />}
            {purchasesArea && (
              <path d={purchasesArea} fill="url(#purchasesFill)" className="animate-area-fade" />
            )}

            {salesPoints && (
              <polyline
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={salesPoints}
                className="animate-line-draw"
              />
            )}
            {purchasesPoints && (
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={purchasesPoints}
                className="animate-line-draw"
                style={{ animationDelay: '120ms' }}
              />
            )}
            {showExpenses && expensesPoints && (
              <polyline
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="4 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={expensesPoints}
                className="animate-area-fade"
              />
            )}

            {series.map((pt, idx) => {
              const cx = getX(idx);
              const sy = getY(pt.sales);
              const py = getY(pt.purchases);
              const isHovered = hoverIdx === idx;
              return (
                <g key={pt.label}>
                  {isHovered && (
                    <line
                      x1={cx}
                      y1={padTop}
                      x2={cx}
                      y2={padTop + chartH}
                      stroke="#94a3b8"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={sy}
                    r={isHovered ? 5 : 3}
                    fill="#2563eb"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="transition-all duration-150"
                  />
                  <circle
                    cx={cx}
                    cy={py}
                    r={isHovered ? 5 : 3}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="transition-all duration-150"
                  />
                  <rect
                    x={cx - chartW / (series.length * 2)}
                    y={padTop}
                    width={chartW / series.length}
                    height={chartH}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverIdx(idx)}
                    onClick={() => setHoverIdx(hoverIdx === idx ? null : idx)}
                  />
                </g>
              );
            })}
          </>
        )}

        {xLabelIndices.map((idx) => {
          const pt = series[idx];
          if (!pt) return null;
          return (
            <text
              key={pt.label}
              x={getX(idx)}
              y={height - 6}
              textAnchor="middle"
              className="fill-slate-400 text-[10px]"
            >
              {pt.label}
            </text>
          );
        })}
      </svg>

      {hoverIdx !== null && series[hoverIdx] ? (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-1.5 text-xs animate-view">
          <span className="font-semibold text-slate-700">{series[hoverIdx].label} 2025</span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-blue-600">
              Sales: {formatINR(series[hoverIdx].sales)}
            </span>
            <span className="font-medium text-emerald-600">
              Purchases: {formatINR(series[hoverIdx].purchases)}
            </span>
            {showExpenses && series[hoverIdx].expenses !== undefined && (
              <span className="font-medium text-amber-600">
                Expenses: {formatINR(series[hoverIdx].expenses || 0)}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-1 text-[10px] text-slate-400 sm:hidden">
          Tap any point on the chart to inspect values
        </div>
      )}
    </div>
  );
}
