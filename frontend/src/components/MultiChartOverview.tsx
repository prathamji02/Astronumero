import React, { useState, useMemo, useEffect } from 'react';
import type { CalculatedData, PratyantarPeriod } from '../types/index.ts';
import { CompactGridCard } from './CompactGridCard.tsx';
import { AccessibleGridTable } from './AccessibleGridTable.tsx';
import { formatToDDMMYYYY } from '../utils/dateFormat.ts';
import {
  buildAnnualChartsList,
  buildYearPratyantarSummary,
  buildDailyCardsForPeriod,
  buildAccessibleTableRows,
} from '../utils/multiChartHelpers.ts';
import { Table, LayoutGrid } from 'lucide-react';
import { calculateMahadashaPeriods } from '../../../shared/src/index.ts';

interface Props {
  data: CalculatedData;
  onOpenCompare?: () => void;
}

export const MultiChartOverview: React.FC<Props> = ({ data, onOpenCompare }) => {
  const birthYear = parseInt(data.birthInput.dateOfBirth.split('-')[0], 10);
  const targetYearRaw = parseInt((data.targetDate || data.birthInput.dateOfBirth).split('-')[0], 10);
  const minTimelineYear = birthYear;
  const maxTimelineYear = Math.max(birthYear + 99, targetYearRaw);

  const [drillLevel, setDrillLevel] = useState<'overview' | 'year' | 'daily'>('overview');
  const [accessibleTableMode, setAccessibleTableMode] = useState<boolean>(false);
  const [liveStatus, setLiveStatus] = useState<string>('');

  const computeInitialWindow = () => {
    const anchor = Math.min(Math.max(targetYearRaw || birthYear, minTimelineYear), maxTimelineYear);
    const initialFrom = Math.max(minTimelineYear, anchor - 6);
    const initialTo = Math.min(maxTimelineYear, initialFrom + 20);
    return { anchor, initialFrom, initialTo };
  };

  const init = computeInitialWindow();
  const [fromYear, setFromYear] = useState<number>(init.initialFrom);
  const [toYear, setToYear] = useState<number>(init.initialTo);
  const [selectedYear, setSelectedYear] = useState<number>(init.anchor);
  const [selectedPratyantar, setSelectedPratyantar] = useState<PratyantarPeriod | null>(null);

  useEffect(() => {
    const next = computeInitialWindow();
    setDrillLevel('overview');
    setFromYear(next.initialFrom);
    setToYear(next.initialTo);
    setSelectedYear(next.anchor);
    setSelectedPratyantar(null);
  }, [data.birthInput.dateOfBirth, data.targetDate, data.birthInput.fullName]);

  const fullMahadashaPeriods = useMemo(() => {
    const spanYears = Math.max(100, toYear - birthYear + 5, selectedYear - birthYear + 5);
    return calculateMahadashaPeriods(data.birthInput.dateOfBirth, data.natal.basicNumber, spanYears) as any;
  }, [data.birthInput.dateOfBirth, data.natal.basicNumber, birthYear, toYear, selectedYear]);

  const annualCharts = useMemo(
    () => buildAnnualChartsList(data, fullMahadashaPeriods, fromYear, toYear, minTimelineYear, maxTimelineYear),
    [data, fullMahadashaPeriods, fromYear, toYear, minTimelineYear, maxTimelineYear]
  );

  const yearPratyantarData = useMemo(
    () => buildYearPratyantarSummary(data, fullMahadashaPeriods, selectedYear, minTimelineYear, maxTimelineYear),
    [data, fullMahadashaPeriods, selectedYear, minTimelineYear, maxTimelineYear]
  );

  const dailyData = useMemo(() => {
    if (!selectedPratyantar) return null;
    return {
      period: selectedPratyantar,
      dailyCards: buildDailyCardsForPeriod(
        data,
        selectedPratyantar,
        yearPratyantarData.mahadashaNumber,
        yearPratyantarData.personalYearNumber
      ),
    };
  }, [selectedPratyantar, yearPratyantarData, data]);

  const currentPratyantarIndex = selectedPratyantar
    ? yearPratyantarData.pratyantarCards.findIndex((c) => c.period.periodOrder === selectedPratyantar.periodOrder)
    : -1;

  const openYearLevel = (yr: number) => {
    setSelectedYear(yr);
    setDrillLevel('year');
    setLiveStatus(`Showing Year ${yr} to ${yr + 1} with 10 Pratyantar periods.`);
  };

  const openDailyLevel = (period: PratyantarPeriod) => {
    setSelectedPratyantar(period);
    setDrillLevel('daily');
    setLiveStatus(`Showing daily charts from ${formatToDDMMYYYY(period.startDate)} to ${formatToDDMMYYYY(period.endDate)}.`);
  };

  const tableRows = useMemo(
    () => buildAccessibleTableRows(drillLevel, data, annualCharts, yearPratyantarData, dailyData, openYearLevel, openDailyLevel),
    [drillLevel, data, annualCharts, yearPratyantarData, dailyData]
  );

  return (
    <div className="space-y-4">
      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>

      {/* Top Control Bar */}
      <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-xl p-3 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono">
            {formatToDDMMYYYY(data.birthInput.dateOfBirth)} (Years {fromYear}–{toYear})
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDrillLevel('overview');
                setLiveStatus('Returned to multi-year chart overview.');
              }}
              className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition shadow-sm"
            >
              Show Chart
            </button>
            {onOpenCompare && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition shadow-sm"
              >
                Compare
              </button>
            )}
            <button
              type="button"
              onClick={() => setAccessibleTableMode((v) => !v)}
              aria-pressed={accessibleTableMode}
              className="px-3.5 py-1.5 rounded-md bg-slate-100 dark:bg-navy-950 border border-slate-300 dark:border-navy-700 text-slate-800 dark:text-slate-200 font-bold text-xs inline-flex items-center gap-1.5 hover:border-emerald-500 transition"
            >
              {accessibleTableMode ? <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" /> : <Table className="w-3.5 h-3.5" aria-hidden="true" />}
              {accessibleTableMode ? 'Card View' : 'Accessible Table View'}
            </button>
          </div>
        </div>

        {/* Legend Pills */}
        <div className="pt-2 border-t border-slate-100 dark:border-navy-800/60 flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span className="px-3 py-0.5 rounded-full bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300">Natal</span>
          <span className="px-3 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">Basic</span>
          <span className="px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">Destiny</span>
          <span className="px-3 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">Mahadasha</span>
          <span className="px-3 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">Personal Year</span>
          <span className="px-3 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">Monthly</span>
          <span className="px-3 py-0.5 rounded-full bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400">Daily</span>
        </div>

        {/* Scores */}
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold pt-1">
          <span className="text-slate-800 dark:text-slate-200">
            Basic : <span className="text-rose-500 font-extrabold">{data.natal.basicNumber}</span>
          </span>
          <span className="text-slate-800 dark:text-slate-200">
            Destiny : <span className="text-emerald-500 font-extrabold">{data.natal.destinyNumber}</span>
          </span>
        </div>

        {/* Navigation Bar (Level 2 & Level 3) */}
        {drillLevel !== 'overview' && (
          <div className="pt-2 border-t border-slate-100 dark:border-navy-800 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (drillLevel === 'daily') setDrillLevel('year');
                else setDrillLevel('overview');
              }}
              className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wide transition shadow-sm"
            >
              Back
            </button>

            {drillLevel === 'year' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedYear <= minTimelineYear}
                  onClick={() => openYearLevel(Math.max(selectedYear - 1, minTimelineYear))}
                  className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wide transition shadow-sm"
                >
                  Previous Year
                </button>
                <button
                  type="button"
                  disabled={selectedYear >= maxTimelineYear}
                  onClick={() => openYearLevel(Math.min(selectedYear + 1, maxTimelineYear))}
                  className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wide transition shadow-sm"
                >
                  Next Year
                </button>
              </div>
            )}

            {drillLevel === 'daily' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPratyantarIndex <= 0}
                  onClick={() => {
                    const prev = yearPratyantarData.pratyantarCards[currentPratyantarIndex - 1];
                    if (prev) openDailyLevel(prev.period);
                  }}
                  className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wide transition shadow-sm"
                >
                  Previous Period
                </button>
                <button
                  type="button"
                  disabled={currentPratyantarIndex >= yearPratyantarData.pratyantarCards.length - 1}
                  onClick={() => {
                    const next = yearPratyantarData.pratyantarCards[currentPratyantarIndex + 1];
                    if (next) openDailyLevel(next.period);
                  }}
                  className="px-4 py-1.5 rounded-md bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wide transition shadow-sm"
                >
                  Next Period
                </button>
              </div>
            )}
          </div>
        )}

        {/* Overview Year Filter Bar */}
        {drillLevel === 'overview' && (
          <div className="pt-2 border-t border-slate-100 dark:border-navy-800 flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
              <span>Date Of Birth:</span>
              <strong className="font-mono text-slate-900 dark:text-white">
                {formatToDDMMYYYY(data.birthInput.dateOfBirth)}
              </strong>
              <span className="mx-2 sm:mx-3 text-slate-300 dark:text-slate-600 font-normal">|</span>
              <span>Time:</span>
              <strong className="font-mono text-slate-900 dark:text-white">
                {data.birthInput.timeOfBirth
                  ? (data.birthInput.timeOfBirth.length === 5 ? `${data.birthInput.timeOfBirth}:00` : data.birthInput.timeOfBirth)
                  : '00:00:00'}
              </strong>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="overview-from-year">From Year:</label>
              <input
                id="overview-from-year"
                type="number"
                min={minTimelineYear}
                max={maxTimelineYear}
                value={fromYear}
                onChange={(e) => setFromYear(parseInt(e.target.value, 10) || minTimelineYear)}
                className="w-20 px-1.5 py-0.5 bg-slate-100 dark:bg-navy-950 border border-slate-300 dark:border-navy-700 rounded text-center text-xs text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="overview-to-year">To Year:</label>
              <input
                id="overview-to-year"
                type="number"
                min={fromYear}
                max={maxTimelineYear}
                value={toYear}
                onChange={(e) => setToYear(parseInt(e.target.value, 10) || Math.min(fromYear + 20, maxTimelineYear))}
                className="w-20 px-1.5 py-0.5 bg-slate-100 dark:bg-navy-950 border border-slate-300 dark:border-navy-700 rounded text-center text-xs text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Content View */}
      {accessibleTableMode ? (
        <AccessibleGridTable
          caption={
            drillLevel === 'overview'
              ? `Multi-Year Numerology Charts (${formatToDDMMYYYY(data.birthInput.dateOfBirth)})`
              : drillLevel === 'year'
              ? `Year ${yearPratyantarData.displayYearRange} — Pratyantar Periods`
              : `Daily Numerology Charts (${formatToDDMMYYYY(dailyData?.period.startDate)} to ${formatToDDMMYYYY(dailyData?.period.endDate)})`
          }
          rows={tableRows}
        />
      ) : (
        <>
          {drillLevel === 'overview' && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              <CompactGridCard grid={data.natal.grid} title="NATAL" isNatal={true} />
              {annualCharts.map((item) => (
                <CompactGridCard
                  key={item.year}
                  grid={item.annualGrid}
                  title={item.title}
                  mahadashaNumber={item.mahadashaNumber}
                  personalYearNumber={item.personalYearNumber}
                  clickable={true}
                  onClick={() => openYearLevel(item.year)}
                />
              ))}
            </div>
          )}

          {drillLevel === 'year' && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              <CompactGridCard grid={data.natal.grid} title="NATAL" isNatal={true} />
              <CompactGridCard
                grid={yearPratyantarData.annualGrid}
                title={yearPratyantarData.yearTitle}
                mahadashaNumber={yearPratyantarData.mahadashaNumber}
                personalYearNumber={yearPratyantarData.personalYearNumber}
                isNatal={true}
              />
              {yearPratyantarData.pratyantarCards.map((pCard, idx) => (
                <CompactGridCard
                  key={idx}
                  grid={pCard.grid}
                  title={pCard.title}
                  mahadashaNumber={yearPratyantarData.mahadashaNumber}
                  personalYearNumber={yearPratyantarData.personalYearNumber}
                  pratyantarNumber={pCard.pratyantarNumber}
                  clickable={true}
                  onClick={() => openDailyLevel(pCard.period)}
                />
              ))}
            </div>
          )}

          {drillLevel === 'daily' && dailyData && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              <CompactGridCard grid={data.natal.grid} title="NATAL" isNatal={true} />
              <CompactGridCard
                grid={yearPratyantarData.annualGrid}
                title={yearPratyantarData.yearTitle}
                mahadashaNumber={yearPratyantarData.mahadashaNumber}
                personalYearNumber={yearPratyantarData.personalYearNumber}
                isNatal={true}
              />
              {dailyData.dailyCards.map((dCard, idx) => (
                <CompactGridCard
                  key={idx}
                  grid={dCard.grid}
                  title={`${dCard.title} (${dCard.weekday.slice(0, 3)})`}
                  mahadashaNumber={yearPratyantarData.mahadashaNumber}
                  personalYearNumber={yearPratyantarData.personalYearNumber}
                  pratyantarNumber={dailyData.period.pratyantarNumber}
                  dayLordNumber={dCard.dayLord}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
