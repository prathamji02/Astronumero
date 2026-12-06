import { calculateBasicNumber } from './basicNumberCalculator.ts';
import { calculateDestinyNumber } from './destinyNumberCalculator.ts';
import { buildNumerologyGrid } from './gridBuilder.ts';
import { extractDigits, parseAndValidateCalendarDate } from './reducers.ts';
import type { BirthInput, GridNumberItem, NatalCalculationResult } from '../types/index.ts';

export function calculateNatalGrid(birthInput: BirthInput): NatalCalculationResult {
  const { dateOfBirth } = birthInput;

  const parsed = parseAndValidateCalendarDate(dateOfBirth);
  if (!parsed.valid) {
    throw new Error(parsed.error || `Invalid dateOfBirth: "${dateOfBirth}". Expected DD-MM-YYYY or YYYY-MM-DD.`);
  }

  const normalizedIso = parsed.isoDate;
  const [yearStr, monthStr, dayStr] = normalizedIso.split('-');
  const dayNum = parsed.day;

  const basicNumber = calculateBasicNumber(dayNum);
  const destinyNumber = calculateDestinyNumber(normalizedIso);

  // Century exclusion: birth year first 2 digits are century, last 2 are remaining
  const fullYearPadded = yearStr.padStart(4, '0');
  const centuryDigitsExcluded = fullYearPadded.slice(0, fullYearPadded.length - 2);
  const remainingYearDigits = fullYearPadded.slice(-2);

  // Remaining date digits: day + month + remainingYearDigits
  const datePartsString = `${dayStr}${monthStr}${remainingYearDigits}`;
  const allDateDigits = extractDigits(datePartsString);
  const nonZeroDateDigits = allDateDigits.filter((d) => d > 0);

  const finalNatalDigits: GridNumberItem[] = [];

  for (const digit of nonZeroDateDigits) {
    finalNatalDigits.push({ value: digit, source: 'natal' });
  }

  // Add Basic Number only when Day of Birth is >= 10 AND not identical to date digits
  const dayDigits = extractDigits(dayStr).filter((d) => d > 0);
  const shouldIncludeBasicNumber = dayNum >= 10 && !dayDigits.includes(basicNumber);
  if (shouldIncludeBasicNumber) {
    finalNatalDigits.push({ value: basicNumber, source: 'basic' });
  }

  finalNatalDigits.push({ value: destinyNumber, source: 'destiny' });

  const grid = buildNumerologyGrid(finalNatalDigits);

  return {
    birthInput: { ...birthInput, dateOfBirth: normalizedIso },
    basicNumber,
    destinyNumber,
    centuryDigitsExcluded,
    remainingYearDigits,
    includedDateDigits: nonZeroDateDigits,
    finalNatalDigits,
    grid,
  };
}
