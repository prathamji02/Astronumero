import { calculateMahadashaPeriods, getActiveMahadasha } from './mahadashaCalculator.ts';
import { calculatePersonalYearForBirthday } from './personalYearCalculator.ts';
import { calculatePratyantarPeriods } from './pratyantarCalculator.ts';
import { addDays, formatDate, parseAndValidateCalendarDate, resolveBirthdayDate } from './reducers.ts';
import type { HundredYearTimelineResult, TimelineYearItem } from '../types/index.ts';

/**
 * Calculates the complete 100-year timeline structure (birthday-to-birthday).
 */
export function calculateHundredYearTimeline(
  dateOfBirth: string,
  basicNumber: number
): HundredYearTimelineResult {
  const parsed = parseAndValidateCalendarDate(dateOfBirth);
  if (!parsed.valid) {
    throw new Error(parsed.error || `Invalid dateOfBirth: ${dateOfBirth}`);
  }

  const mahadashaPeriods = calculateMahadashaPeriods(parsed.isoDate, basicNumber, 100);
  const birthYear = parsed.year;
  const timelineYears: TimelineYearItem[] = [];

  for (let age = 0; age < 100; age++) {
    const calendarYear = birthYear + age;
    const yearStartDate = resolveBirthdayDate(calendarYear, parsed.month, parsed.day);
    const nextYearStartDate = resolveBirthdayDate(calendarYear + 1, parsed.month, parsed.day);
    const yearEndDate = addDays(nextYearStartDate, -1);

    const startDateStr = formatDate(yearStartDate);
    const endDateStr = formatDate(yearEndDate);

    const activeMahadasha = getActiveMahadasha(mahadashaPeriods, startDateStr);
    const personalYearCalc = calculatePersonalYearForBirthday(parsed.isoDate, calendarYear);

    const pratyantarPeriods = calculatePratyantarPeriods(
      startDateStr,
      endDateStr,
      personalYearCalc.personalYearNumber
    );

    timelineYears.push({
      age,
      calendarYear,
      startDate: startDateStr,
      endDate: endDateStr,
      mahadashaNumber: activeMahadasha ? activeMahadasha.number : basicNumber,
      personalYearNumber: personalYearCalc.personalYearNumber,
      pratyantarPeriods,
    });
  }

  const finalEndDate = timelineYears[timelineYears.length - 1].endDate;

  return {
    birthDate: parsed.isoDate,
    endDate: finalEndDate,
    timelineYears,
  };
}
