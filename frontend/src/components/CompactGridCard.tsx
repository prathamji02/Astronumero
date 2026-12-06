import React from 'react';
import type { NumerologyGrid, GridCell } from '../types/index.ts';
import { formatToDDMMYYYY } from '../utils/dateFormat.ts';

interface Props {
  grid: NumerologyGrid;
  title: string;
  mahadashaNumber?: number | null;
  personalYearNumber?: number | null;
  pratyantarNumber?: number | null;
  dayLordNumber?: number | null;
  isNatal?: boolean;
  onClick?: () => void;
  clickable?: boolean;
}

const SOURCE_TEXT_COLORS: Record<string, string> = {
  natal: 'text-slate-800 dark:text-slate-100',
  basic: 'text-rose-500 dark:text-rose-400 font-bold',
  destiny: 'text-emerald-600 dark:text-emerald-400 font-bold',
  mahadasha: 'text-purple-600 dark:text-purple-400 font-bold',
  personal_year: 'text-amber-500 dark:text-amber-400 font-bold',
  pratyantar: 'text-teal-600 dark:text-teal-400 font-bold',
  day_lord: 'text-rose-500 dark:text-pink-400 font-bold',
};

function formatDisplayTitle(rawTitle: string): string {
  if (!rawTitle) return '';
  if (rawTitle.includes(' - ')) {
    const [start, end] = rawTitle.split(' - ');
    return `${formatToDDMMYYYY(start)} to ${formatToDDMMYYYY(end)}`;
  }
  return formatToDDMMYYYY(rawTitle);
}

export const CompactGridCard: React.FC<Props> = ({
  grid,
  title,
  mahadashaNumber,
  personalYearNumber,
  pratyantarNumber,
  dayLordNumber,
  onClick,
  clickable = false,
}) => {
  const rows: GridCell[][] = [[], [], []];
  for (const cell of grid.cells) {
    if (cell.row >= 0 && cell.row < 3) {
      rows[cell.row].push(cell);
    }
  }
  for (const row of rows) {
    row.sort((a, b) => a.col - b.col);
  }

  const formattedTitle = formatDisplayTitle(title);

  // Spoken summary of populated cells in grid order (row 0 -> 2)
  const populatedSummary = rows
    .flat()
    .filter((c) => c.items.length > 0)
    .map((c) => `Cell ${c.positionNumber}: ${c.items.map((i) => `${i.value} (${i.source.replace('_', ' ')})`).join(', ')}`)
    .join('; ');

  const extraMeta = [
    mahadashaNumber != null ? `Mahadasha ${mahadashaNumber}` : null,
    personalYearNumber != null ? `Personal Year ${personalYearNumber}` : null,
    pratyantarNumber != null ? `Pratyantar ${pratyantarNumber}` : null,
    dayLordNumber != null ? `Day Lord ${dayLordNumber}` : null,
  ]
    .filter(Boolean)
    .join(', ');

  const fullAriaLabel = `${formattedTitle} numerology chart.${extraMeta ? ` ${extraMeta}.` : ''} Present numbers: ${populatedSummary || 'None'}.${clickable ? ' Press Enter to open detailed view.' : ''}`;

  return (
    <div
      onClick={onClick}
      role={clickable ? 'button' : 'region'}
      tabIndex={0}
      onKeyDown={(e) => {
        if (clickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
      aria-label={fullAriaLabel}
      className={`bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700/80 rounded-xl overflow-hidden shadow-sm transition-all duration-150 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none ${clickable ? 'cursor-pointer hover:border-emerald-500 hover:shadow-md hover:scale-[1.01]' : ''
        }`}
    >
      {/* Green Header Banner */}
      <div className="bg-[#008000] dark:bg-[#047857] text-white py-1.5 px-2.5 text-center select-none">
        <div className="text-[11px] sm:text-xs font-bold tracking-tight leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
          {formattedTitle}
        </div>
      </div>

      {/* Visual 3x3 Table Grid (hidden from linear Tab order so blind users hear 1 clean summary per card instead of 10 stops) */}
      <div
        className="p-1.5 sm:p-2 bg-white dark:bg-navy-950/60"
        aria-hidden="true"
      >
        <div className="grid grid-cols-3 border border-slate-200 dark:border-navy-800 rounded-lg overflow-hidden">
          {rows.flatMap((rowCells, rIdx) =>
            rowCells.map((cell, cIdx) => {
              const hasNumbers = cell.items.length > 0;
              const hasRightBorder = cIdx < 2;
              const hasBottomBorder = rIdx < 2;

              return (
                <div
                  key={cell.positionNumber}
                  className={`h-9 sm:h-10 flex items-center justify-center p-0.5 bg-white dark:bg-navy-900/80 ${hasRightBorder ? 'border-r border-slate-200 dark:border-navy-800' : ''
                    } ${hasBottomBorder ? 'border-b border-slate-200 dark:border-navy-800' : ''}`}
                  title={`Position ${cell.positionNumber}${hasNumbers
                      ? `: ${cell.items.map((i) => `${i.value} (${i.source})`).join(', ')}`
                      : ': Empty'
                    }`}
                >
                  {hasNumbers ? (
                    <span className="text-xs sm:text-sm font-black tracking-tight flex items-center justify-center flex-wrap">
                      {cell.items.map((item, iIdx) => (
                        <span
                          key={iIdx}
                          className={SOURCE_TEXT_COLORS[item.source] || 'text-slate-800 dark:text-slate-100'}
                        >
                          {item.value}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="text-slate-300 dark:text-navy-700 text-xs select-none">
                      &nbsp;
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
