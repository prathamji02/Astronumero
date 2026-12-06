import {
  formatToDDMMYYYY as sharedFormatDDMMYYYY,
  parseAndValidateCalendarDate,
  parseDate,
} from '../../../shared/src/index.ts';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export function formatToDDMMYYYY(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '';
  return sharedFormatDDMMYYYY(dateInput);
}

export function formatToDDMMYYYYWithTime(dateInput: string | null | undefined): string {
  if (!dateInput) return '';
  const clean = String(dateInput).trim();
  const [dPart, tPart] = clean.split(/[T ]/);
  const fDate = sharedFormatDDMMYYYY(dPart);
  if (tPart) {
    const cleanTime = tPart.replace('Z', '').slice(0, 5);
    return `${fDate} ${cleanTime}`;
  }
  return fDate;
}

/**
 * Converts a YYYY-MM-DD or DD-MM-YYYY date into natural speech text for blind screen readers.
 * Example: "13-08-1994" -> "13 August 1994, Saturday"
 */
export function formatSpokenDate(dateInput: string | null | undefined): string {
  if (!dateInput) return '';
  const parsed = parseAndValidateCalendarDate(dateInput);
  if (!parsed.valid) return formatToDDMMYYYY(dateInput);
  const dObj = parseDate(parsed.isoDate);
  const monthName = MONTH_NAMES[parsed.month - 1] || String(parsed.month);
  const weekdayName = WEEKDAY_NAMES[dObj.getDay()] || '';
  const dd = String(parsed.day).padStart(2, '0');
  return weekdayName
    ? `${dd} ${monthName} ${parsed.year}, ${weekdayName}`
    : `${dd} ${monthName} ${parsed.year}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export { parseAndValidateCalendarDate };
