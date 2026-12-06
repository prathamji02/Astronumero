import type { CalculatedData, NumerologyGrid, PratyantarPeriod } from '../types/index.ts';
import type { MahadashaPeriod } from '../../../shared/src/index.ts';
import { formatToDDMMYYYY } from './dateFormat.ts';
import type { AccessibleGridRow } from '../components/AccessibleGridTable.tsx';
import {
  calculatePersonalYearForBirthday,
  getActiveMahadasha,
  calculateAnnualGrid,
  calculatePratyantarPeriods,
  calculateDayLord,
  buildNumerologyGrid,
  addDays,
  parseDate,
  formatDate,
} from '../../../shared/src/index.ts';

export interface AnnualCardData {
  year: number;
  title: string;
  displayRange: string;
  mahadashaNumber: number;
  personalYearNumber: number;
  annualGrid: NumerologyGrid;
}

export interface PratyantarCardData {
  period: PratyantarPeriod;
  title: string;
  displayRange: string;
  grid: NumerologyGrid;
  pratyantarNumber: number | null;
}

export interface DailyCardData {
  dateStr: string;
  title: string;
  weekday: string;
  grid: NumerologyGrid;
  dayLord: number | null;
}

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function buildAnnualChartsList(
  data: CalculatedData,
  fullMahadashaPeriods: MahadashaPeriod[],
  fromYear: number,
  toYear: number,
  minTimelineYear: number,
  maxTimelineYear: number
): AnnualCardData[] {
  const list: AnnualCardData[] = [];
  const clampedStart = Math.max(Math.min(fromYear, toYear), minTimelineYear);
  const clampedEnd = Math.min(Math.max(fromYear, toYear), maxTimelineYear);

  for (let yr = clampedStart; yr <= clampedEnd; yr++) {
    const py = calculatePersonalYearForBirthday(data.birthInput.dateOfBirth, yr);
    const md = getActiveMahadasha(fullMahadashaPeriods as any, py.startDate) || fullMahadashaPeriods[0];
    const annualRes = calculateAnnualGrid(
      data.natal.grid as any,
      md.number,
      py.personalYearNumber,
      py.startDate,
      py.endDate
    );

    list.push({
      year: yr,
      title: `${py.startDate} - ${py.endDate}`,
      displayRange: `${formatToDDMMYYYY(py.startDate)} to ${formatToDDMMYYYY(py.endDate)}`,
      mahadashaNumber: md.number,
      personalYearNumber: py.personalYearNumber,
      annualGrid: annualRes.annualGrid as any,
    });
  }
  return list;
}

export function buildYearPratyantarSummary(
  data: CalculatedData,
  fullMahadashaPeriods: MahadashaPeriod[],
  selectedYear: number,
  minTimelineYear: number,
  maxTimelineYear: number
) {
  const safeYear = Math.min(Math.max(selectedYear, minTimelineYear), maxTimelineYear);
  const py = calculatePersonalYearForBirthday(data.birthInput.dateOfBirth, safeYear);
  const md = getActiveMahadasha(fullMahadashaPeriods as any, py.startDate) || fullMahadashaPeriods[0];
  const annualRes = calculateAnnualGrid(
    data.natal.grid as any,
    md.number,
    py.personalYearNumber,
    py.startDate,
    py.endDate
  );
  const pratyantarList = calculatePratyantarPeriods(py.startDate, py.endDate, py.personalYearNumber);

  const pratyantarCards: PratyantarCardData[] = pratyantarList.map((p) => {
    const items = [
      ...(data.natal.grid.allNumbers as any),
      { value: md.number, source: 'mahadasha' as const },
      { value: py.personalYearNumber, source: 'personal_year' as const },
    ];
    if (!p.isBlank && p.pratyantarNumber !== null) {
      items.push({ value: p.pratyantarNumber, source: 'pratyantar' as const });
    }
    const grid = buildNumerologyGrid(items);
    const rangeStr = `${formatToDDMMYYYY(p.startDate)} to ${formatToDDMMYYYY(p.endDate)}`;
    return {
      period: p,
      title: p.isBlank ? `Blank: ${p.startDate} - ${p.endDate}` : `${p.startDate} - ${p.endDate}`,
      displayRange: p.isBlank ? `Blank Remainder (${rangeStr})` : `Pratyantar ${p.pratyantarNumber}: ${rangeStr}`,
      grid: grid as any,
      pratyantarNumber: p.pratyantarNumber,
    };
  });

  return {
    year: safeYear,
    yearTitle: `${py.startDate} - ${py.endDate}`,
    displayYearRange: `${formatToDDMMYYYY(py.startDate)} to ${formatToDDMMYYYY(py.endDate)}`,
    mahadashaNumber: md.number,
    personalYearNumber: py.personalYearNumber,
    annualGrid: annualRes.annualGrid as any,
    pratyantarCards,
  };
}

export function buildDailyCardsForPeriod(
  data: CalculatedData,
  selectedPratyantar: PratyantarPeriod,
  mahadashaNumber: number,
  personalYearNumber: number
): DailyCardData[] {
  const { startDate, endDate, pratyantarNumber, isBlank } = selectedPratyantar;
  const startObj = parseDate(startDate);
  const endObj = parseDate(endDate);
  const diffDays = Math.round((endObj.getTime() - startObj.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const dailyCards: DailyCardData[] = [];
  for (let i = 0; i < diffDays; i++) {
    const curDateObj = addDays(startObj, i);
    const curDateStr = formatDate(curDateObj);
    const dayLordCalc = !isBlank && pratyantarNumber !== null ? calculateDayLord(curDateStr, pratyantarNumber) : null;

    const items = [
      ...(data.natal.grid.allNumbers as any),
      { value: mahadashaNumber, source: 'mahadasha' as const },
      { value: personalYearNumber, source: 'personal_year' as const },
    ];
    if (pratyantarNumber !== null && !isBlank) {
      items.push({ value: pratyantarNumber, source: 'pratyantar' as const });
    }
    if (dayLordCalc) {
      items.push({ value: dayLordCalc.dayLordNumber, source: 'day_lord' as const });
    }

    dailyCards.push({
      dateStr: curDateStr,
      title: formatToDDMMYYYY(curDateStr),
      weekday: dayLordCalc?.weekday || WEEKDAY_NAMES[curDateObj.getDay()],
      grid: buildNumerologyGrid(items) as any,
      dayLord: dayLordCalc?.dayLordNumber ?? null,
    });
  }
  return dailyCards;
}

export function buildAccessibleTableRows(
  drillLevel: 'overview' | 'year' | 'daily',
  data: CalculatedData,
  annualCharts: AnnualCardData[],
  yearPratyantarData: ReturnType<typeof buildYearPratyantarSummary>,
  dailyData: { period: PratyantarPeriod; dailyCards: DailyCardData[] } | null,
  onOpenYear: (year: number) => void,
  onOpenDaily: (period: PratyantarPeriod) => void
): AccessibleGridRow[] {
  if (drillLevel === 'overview') {
    return [
      {
        key: 'natal',
        label: `NATAL (${formatToDDMMYYYY(data.birthInput.dateOfBirth)})`,
        metaText: `Basic ${data.natal.basicNumber}, Destiny ${data.natal.destinyNumber}`,
        grid: data.natal.grid,
      },
      ...annualCharts.map((c) => ({
        key: c.year,
        label: c.displayRange,
        metaText: `Mahadasha ${c.mahadashaNumber}, Personal Year ${c.personalYearNumber}`,
        grid: c.annualGrid,
        onSelect: () => onOpenYear(c.year),
        selectLabel: 'Open Pratyantar',
      })),
    ];
  }
  if (drillLevel === 'year') {
    return yearPratyantarData.pratyantarCards.map((pCard, idx) => ({
      key: idx,
      label: pCard.displayRange,
      metaText: `M ${yearPratyantarData.mahadashaNumber}, PY ${yearPratyantarData.personalYearNumber}${pCard.pratyantarNumber ? `, Pratyantar ${pCard.pratyantarNumber}` : ', Blank Remainder'}`,
      grid: pCard.grid,
      onSelect: () => onOpenDaily(pCard.period),
      selectLabel: 'Open Daily Grids',
    }));
  }
  if (drillLevel === 'daily' && dailyData) {
    return dailyData.dailyCards.map((d, idx) => ({
      key: idx,
      label: `${d.title} (${d.weekday})`,
      metaText: `M ${yearPratyantarData.mahadashaNumber}, PY ${yearPratyantarData.personalYearNumber}${dailyData.period.pratyantarNumber ? `, P ${dailyData.period.pratyantarNumber}` : ', Blank'}${d.dayLord ? `, Day Lord ${d.dayLord}` : ''}`,
      grid: d.grid,
    }));
  }
  return [];
}
