import { WEEKDAY_NUMBER_MAP } from './constants.ts';
import {
  addDays,
  extractDigits,
  formatDate,
  parseAndValidateCalendarDate,
  reduceToSingleDigit,
  resolveBirthdayDate,
} from './reducers.ts';
import type { PersonalYearCalculation } from '../types/index.ts';

/**
 * Calculates the Personal Year for a specific birthday calendar year according to Section 11:
 * Sum:
 * 1. All digits of the birth day.
 * 2. All digits of the birth month.
 * 3. Individual digits of the last two digits of the birthday calendar year.
 * 4. The weekday number of the birthday in that calendar year.
 * Reduced to a single digit (1-9).
 *
 * Runs from the birthday of `birthdayYear` to the day before the next birthday in `birthdayYear + 1`.
 */
export function calculatePersonalYearForBirthday(
  dateOfBirth: string,
  birthdayYear: number
): PersonalYearCalculation {
  const parsed = parseAndValidateCalendarDate(dateOfBirth);
  if (!parsed.valid) {
    throw new Error(parsed.error || `Invalid dateOfBirth: ${dateOfBirth}`);
  }

  const bDayStr = String(parsed.day).padStart(2, '0');
  const bMonthStr = String(parsed.month).padStart(2, '0');
  const birthDayDigits = extractDigits(bDayStr);
  const birthMonthDigits = extractDigits(bMonthStr);

  const birthdayDate = resolveBirthdayDate(birthdayYear, parsed.month, parsed.day);
  const nextBirthdayDate = resolveBirthdayDate(birthdayYear + 1, parsed.month, parsed.day);
  const endDate = addDays(nextBirthdayDate, -1);

  const dayOfWeekIndex = birthdayDate.getDay();
  const weekdayMapping = WEEKDAY_NUMBER_MAP[dayOfWeekIndex];
  if (!weekdayMapping) {
    throw new Error(`Unexpected day of week index: ${dayOfWeekIndex}`);
  }

  const yearLastTwoStr = String(birthdayYear).slice(-2).padStart(2, '0');
  const yearLastTwoDigits = extractDigits(yearLastTwoStr);

  const sumDay = birthDayDigits.reduce((acc, d) => acc + d, 0);
  const sumMonth = birthMonthDigits.reduce((acc, d) => acc + d, 0);
  const sumYear = yearLastTwoDigits.reduce((acc, d) => acc + d, 0);
  const sumWeekday = weekdayMapping.number;

  const calculationSum = sumDay + sumMonth + sumYear + sumWeekday;
  const personalYearNumber = reduceToSingleDigit(calculationSum);

  return {
    calendarYear: birthdayYear,
    startDate: formatDate(birthdayDate),
    endDate: formatDate(endDate),
    birthdayDate: formatDate(birthdayDate),
    birthdayWeekday: weekdayMapping.name,
    birthdayWeekdayNumber: sumWeekday,
    birthDayDigits,
    birthMonthDigits,
    yearLastTwoDigits,
    calculationSum,
    personalYearNumber,
  };
}

/**
 * Finds the active Personal Year for a given target date (YYYY-MM-DD or DD-MM-YYYY).
 */
export function getActivePersonalYear(
  dateOfBirth: string,
  targetDate: string
): PersonalYearCalculation {
  const dobParsed = parseAndValidateCalendarDate(dateOfBirth);
  const targetParsed = parseAndValidateCalendarDate(targetDate);
  if (!dobParsed.valid) throw new Error(dobParsed.error || `Invalid DOB: ${dateOfBirth}`);
  if (!targetParsed.valid) throw new Error(targetParsed.error || `Invalid targetDate: ${targetDate}`);

  const targetYear = targetParsed.year;
  const targetIso = targetParsed.isoDate;
  const currentYearBirthdayIso = formatDate(resolveBirthdayDate(targetYear, dobParsed.month, dobParsed.day));

  const activeBirthdayYear = targetIso >= currentYearBirthdayIso ? targetYear : targetYear - 1;

  return calculatePersonalYearForBirthday(dobParsed.isoDate, activeBirthdayYear);
}
