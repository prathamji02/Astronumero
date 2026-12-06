import { reduceToSingleDigit, extractDigits, parseAndValidateCalendarDate } from './reducers.ts';

/**
 * Calculates the Destiny Number (Bhagyank) from the full date of birth.
 * Accepts DD-MM-YYYY or YYYY-MM-DD, validates real calendar date, and sums all digits.
 */
export function calculateDestinyNumber(dateOfBirth: string): number {
  const parsed = parseAndValidateCalendarDate(dateOfBirth);
  const digits = extractDigits(parsed.valid ? parsed.isoDate : dateOfBirth);
  if (digits.length < 8) {
    throw new Error(`Invalid date format for Destiny Number: "${dateOfBirth}". Expected DD-MM-YYYY or YYYY-MM-DD.`);
  }
  const sum = digits.reduce((acc, d) => acc + d, 0);
  return reduceToSingleDigit(sum);
}
