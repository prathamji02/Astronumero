import React, { useRef, useState } from 'react';
import type { NumerologyGrid, GridCell } from '../types/index.ts';
import { Volume2 } from 'lucide-react';

interface Props {
  grid: NumerologyGrid;
  title: string;
  subtitle?: string;
  dateRange?: string;
}

const SOURCE_LABELS: Record<string, { label: string; badgeClass: string; desc: string }> = {
  natal: {
    label: 'Natal',
    badgeClass: 'bg-sky-50 dark:bg-sky-950 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800',
    desc: 'From birth date digits',
  },
  basic: {
    label: 'Mulank',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    desc: 'Basic Number from birth day',
  },
  destiny: {
    label: 'Bhagyank',
    badgeClass: 'bg-amber-50 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    desc: 'Destiny Number from full DOB',
  },
  mahadasha: {
    label: 'Mahadasha',
    badgeClass: 'bg-purple-50 dark:bg-purple-950 text-purple-900 dark:text-purple-300 border-purple-300 dark:border-purple-800',
    desc: 'Active Mahadasha planetary cycle',
  },
  personal_year: {
    label: 'Pers. Year',
    badgeClass: 'bg-yellow-50 dark:bg-yellow-950 text-yellow-900 dark:text-yellow-300 border-yellow-300 dark:border-yellow-800',
    desc: 'Active Personal Year number',
  },
  pratyantar: {
    label: 'Pratyantar',
    badgeClass: 'bg-teal-50 dark:bg-teal-950 text-teal-900 dark:text-teal-300 border-teal-300 dark:border-teal-800',
    desc: 'Active Pratyantar period',
  },
  day_lord: {
    label: 'Day Lord',
    badgeClass: 'bg-rose-50 dark:bg-rose-950 text-rose-900 dark:text-rose-300 border-rose-300 dark:border-rose-800',
    desc: 'Active Daily Day Lord number',
  },
};

export const NumerologyGridCard: React.FC<Props> = ({ grid, title, subtitle, dateRange }) => {
  const cellRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [showTextTable, setShowTextTable] = useState(false);

  const rows: GridCell[][] = [[], [], []];
  for (const cell of grid.cells) {
    if (cell.row >= 0 && cell.row < 3) {
      rows[cell.row].push(cell);
    }
  }
  for (const row of rows) {
    row.sort((a, b) => a.col - b.col);
  }
  const orderedCells = rows.flat();

  const presentDescriptions = orderedCells
    .filter((c) => c.items.length > 0)
    .map((c) => `Position ${c.positionNumber} appears ${c.items.length} time${c.items.length > 1 ? 's' : ''} (${c.items.map((i) => SOURCE_LABELS[i.source]?.label || i.source).join(', ')})`);
  const missingPositions = orderedCells.filter((c) => c.items.length === 0).map((c) => c.positionNumber);

  const handleCellKeyDown = (index: number, e: React.KeyboardEvent<HTMLDivElement>) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    let nextIdx: number | null = null;

    if (e.key === 'ArrowRight') nextIdx = row * 3 + ((col + 1) % 3);
    else if (e.key === 'ArrowLeft') nextIdx = row * 3 + ((col + 2) % 3);
    else if (e.key === 'ArrowDown') nextIdx = ((row + 1) % 3) * 3 + col;
    else if (e.key === 'ArrowUp') nextIdx = ((row + 2) % 3) * 3 + col;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = 8;

    if (nextIdx !== null) {
      e.preventDefault();
      cellRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700/80 rounded-2xl p-6 sm:p-7 shadow-sm dark:shadow-xl relative overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 border-b border-slate-200 dark:border-navy-800 pb-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-wide">{title}</h3>
          {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dateRange && (
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-navy-800 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 font-mono">
              {dateRange}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTextTable((v) => !v)}
            aria-pressed={showTextTable}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-navy-950 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-navy-700 hover:border-emerald-500 transition"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            {showTextTable ? 'Hide Table View' : 'Accessible Table View'}
          </button>
        </div>
      </div>

      {/* Screen Reader Spoken Summary */}
      <div className="mb-5 p-3.5 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <strong className="text-slate-900 dark:text-white">Grid Summary: </strong>
        {presentDescriptions.length > 0 ? presentDescriptions.join('; ') : 'No numbers active'}.
        {missingPositions.length > 0 && ` Missing numbers: ${missingPositions.join(', ')}.`}
      </div>

      {/* Screen Reader Semantic Table (Always in DOM for AT, visually shown when toggled) */}
      <div className={showTextTable ? 'mb-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-navy-800' : 'sr-only'}>
        <table className="w-full text-left text-xs sm:text-sm" aria-label={`3 by 3 Numerology Grid for ${title}`}>
          <caption className="sr-only">Accessible tabular view of the 3 by 3 numerology grid numbers and sources.</caption>
          <thead className="bg-slate-50 dark:bg-navy-950 text-slate-500 dark:text-slate-400 font-mono text-xs border-b border-slate-200 dark:border-navy-800">
            <tr>
              <th scope="col" className="py-2.5 px-3">Grid Position</th>
              <th scope="col" className="py-2.5 px-3">Count</th>
              <th scope="col" className="py-2.5 px-3">Digits</th>
              <th scope="col" className="py-2.5 px-3">Sources</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-navy-800/60">
            {orderedCells.map((cell) => {
              const count = cell.items.length;
              const digits = count > 0 ? cell.items.map((i) => i.value).join('') : 'Empty';
              const sources = count > 0 ? cell.items.map((i) => SOURCE_LABELS[i.source]?.label || i.source).join(', ') : 'None';
              return (
                <tr key={cell.positionNumber}>
                  <td className="py-2 px-3 font-semibold">Position {cell.positionNumber} (Row {cell.row + 1}, Col {cell.col + 1})</td>
                  <td className="py-2 px-3 font-mono">{count}</td>
                  <td className="py-2 px-3 font-mono font-bold">{digits}</td>
                  <td className="py-2 px-3">{sources}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Visual 3x3 Grid with full keyboard Arrow navigation */}
      <div
        className="grid grid-cols-3 gap-3 sm:gap-4 max-w-lg mx-auto"
        role="grid"
        aria-label={`Interactive 3 by 3 numerology grid for ${title}. Use arrow keys to move between positions.`}
      >
        {orderedCells.map((cell, idx) => {
          const hasNumbers = cell.items.length > 0;
          return (
            <div
              key={cell.positionNumber}
              ref={(el) => {
                cellRefs.current[idx] = el;
              }}
              role="gridcell"
              tabIndex={0}
              onKeyDown={(e) => handleCellKeyDown(idx, e)}
              className={`min-h-[110px] sm:min-h-[128px] rounded-2xl p-3 flex flex-col justify-between border transition-all duration-200 focus:ring-2 focus:ring-emerald-400 focus:outline-none ${
                hasNumbers
                  ? 'bg-slate-50 dark:bg-navy-800/90 border-slate-300 dark:border-navy-600 shadow-sm'
                  : 'bg-slate-100/50 dark:bg-navy-950/60 border-slate-200 dark:border-navy-800/60'
              }`}
              aria-label={`Row ${cell.row + 1}, Column ${cell.col + 1}, Position ${cell.positionNumber}: ${
                hasNumbers
                  ? `${cell.items.length} occurrence(s) of ${cell.positionNumber} from ${cell.items
                      .map((i) => SOURCE_LABELS[i.source]?.label || i.source)
                      .join(', ')}`
                  : 'Empty cell'
              }`}
            >
              <div className="flex justify-between items-center text-xs sm:text-sm font-mono">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">
                  #{cell.positionNumber}
                </span>
                {hasNumbers && (
                  <span className="text-[11px] sm:text-xs text-emerald-800 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-900">
                    ×{cell.items.length}
                  </span>
                )}
              </div>

              <div className="text-center my-auto py-1">
                {hasNumbers ? (
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-wider text-slate-900 dark:text-white">
                    {cell.items.map((i) => i.value).join('')}
                  </div>
                ) : (
                  <div className="text-slate-400 dark:text-slate-500 text-base font-medium tracking-widest">—</div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 justify-center min-h-[24px]">
                {cell.items.map((item, iIdx) => {
                  const meta = SOURCE_LABELS[item.source] || {
                    label: item.source,
                    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
                  };
                  return (
                    <span
                      key={iIdx}
                      className={`text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-navy-800 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Source Legend:</span>
        {Object.entries(SOURCE_LABELS).map(([key, meta]) => (
          <span key={key} className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border text-[11px] sm:text-xs font-medium ${meta.badgeClass}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
            {meta.label}
          </span>
        ))}
      </div>
    </div>
  );
};
