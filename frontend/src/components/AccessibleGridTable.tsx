import React from 'react';
import type { NumerologyGrid } from '../types/index.ts';

export interface AccessibleGridRow {
  key: string | number;
  label: string;
  metaText: string;
  grid: NumerologyGrid;
  onSelect?: () => void;
  selectLabel?: string;
}

interface Props {
  caption: string;
  rows: AccessibleGridRow[];
}

function formatGridCellsSummary(grid: NumerologyGrid): string {
  const orderedPositions = [3, 1, 9, 6, 7, 5, 2, 8, 4];
  const cellMap = new Map(grid.cells.map((c) => [c.positionNumber, c]));
  const present = orderedPositions
    .map((pos) => {
      const cell = cellMap.get(pos);
      if (!cell || cell.items.length === 0) return null;
      return `${cell.items.map((i) => i.value).join('')} (${cell.items.map((i) => i.source.replace('_', ' ')).join('+')})`;
    })
    .filter(Boolean);
  return present.length > 0 ? present.join(' | ') : 'Empty';
}

export const AccessibleGridTable: React.FC<Props> = ({ caption, rows }) => {
  return (
    <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm" aria-label={caption}>
          <caption className="p-3 text-left font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-950">
            {caption}
          </caption>
          <thead className="bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-400 uppercase font-mono text-[11px] border-b border-slate-200 dark:border-navy-800">
            <tr>
              <th scope="col" className="py-3 px-4">Period / Date (DD-MM-YYYY)</th>
              <th scope="col" className="py-3 px-4">Active Dasha Numbers</th>
              <th scope="col" className="py-3 px-4">Present Grid Numbers (by Position)</th>
              <th scope="col" className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-navy-800/60">
            {rows.map((r) => (
              <tr key={r.key} className="hover:bg-slate-50 dark:hover:bg-navy-800/40">
                <th scope="row" className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                  {r.label}
                </th>
                <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">
                  {r.metaText}
                </td>
                <td className="py-3 px-4 font-mono text-xs text-slate-800 dark:text-slate-200">
                  {formatGridCellsSummary(r.grid)}
                </td>
                <td className="py-3 px-4 text-right">
                  {r.onSelect ? (
                    <button
                      type="button"
                      onClick={r.onSelect}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      {r.selectLabel || 'Inspect'}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
