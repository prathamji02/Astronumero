/**
 * Core digit reduction and deterministic DD-MM-YYYY / YYYY-MM-DD calendar utilities.
 * Timezone-safe across all operating systems, locales, and browsers.
 */

export function reduceToSingleDigit(num: number): number {
  if (num <= 0) return 0;
  let current = Math.floor(Math.abs(num));
  while (current > 9) {
    let sum = 0;
    while (current > 0) {
      sum += current % 10;
      current = Math.floor(current / 10);
    }
    current = sum;
  }
  return current;
}

export function extractDigits(value: string | number): number[] {
  return String(value)
    .replace(/\D/g, '')
    .split('')
    .map(Number);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  if (month < 1 || month > 12) return 0;
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

/**
 * Parses either DD-MM-YYYY, DD/MM/YYYY, DDMMYYYY, or YYYY-MM-DD (optionally with timestamp)
 * and verifies that the calendar date genuinely exists.
 */
export function parseAndValidateCalendarDate(input: string): {
  valid: boolean;
  isoDate: string;
  displayDate: string;
  year: number;
  month: number;
  day: number;
  error?: string;
} {
  if (!input || typeof input !== 'string') {
    return { valid: false, isoDate: '', displayDate: '', year: 0, month: 0, day: 0, error: 'Date is required.' };
  }

  const rawDatePart = input.trim().split(/[T ]/)[0].replace(/\//g, '-');
  let day = 0;
  let month = 0;
  let year = 0;

  if (/^\d{8}$/.test(rawDatePart)) {
    day = parseInt(rawDatePart.slice(0, 2), 10);
    month = parseInt(rawDatePart.slice(2, 4), 10);
    year = parseInt(rawDatePart.slice(4, 8), 10);
  } else {
    const parts = rawDatePart.split('-');
    if (parts.length !== 3) {
      return {
        valid: false,
        isoDate: '',
        displayDate: '',
        year: 0,
        month: 0,
        day: 0,
        error: 'Please enter a valid date in DD-MM-YYYY format (for example 13-08-1994).',
      };
    }

    if (parts[0].length === 4) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      day = parseInt(parts[2], 10);
    } else if (parts[2].length === 4) {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      year = parseInt(parts[2], 10);
    } else {
      return {
        valid: false,
        isoDate: '',
        displayDate: '',
        year: 0,
        month: 0,
        day: 0,
        error: 'Year must be 4 digits in DD-MM-YYYY format (for example 13-08-1994).',
      };
    }
  }

  if (isNaN(year) || isNaN(month) || isNaN(day) || year < 1800 || year > 2500) {
    return {
      valid: false,
      isoDate: '',
      displayDate: '',
      year,
      month,
      day,
      error: 'Year must be between 1800 and 2500.',
    };
  }

  if (month < 1 || month > 12) {
    return {
      valid: false,
      isoDate: '',
      displayDate: '',
      year,
      month,
      day,
      error: 'Month must be between 01 and 12.',
    };
  }

  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return {
      valid: false,
      isoDate: '',
      displayDate: '',
      year,
      month,
      day,
      error: `Invalid day ${String(day).padStart(2, '0')} for month ${String(month).padStart(2, '0')} in year ${year} (maximum is ${maxDay}).`,
    };
  }

  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const yyyy = String(year).padStart(4, '0');

  return {
    valid: true,
    isoDate: `${yyyy}-${mm}-${dd}`,
    displayDate: `${dd}-${mm}-${yyyy}`,
    year,
    month,
    day,
  };
}

/**
 * Formats a Date object as YYYY-MM-DD using noon-safe calendar components.
 */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Universally formats any Date object or ISO / YYYY-MM-DD / DDMMYYYY string to DD-MM-YYYY.
 */
export function formatToDDMMYYYY(dateInput: Date | string): string {
  if (!dateInput) return '';
  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return '';
    const y = dateInput.getFullYear();
    const m = String(dateInput.getMonth() + 1).padStart(2, '0');
    const d = String(dateInput.getDate()).padStart(2, '0');
    return `${d}-${m}-${y}`;
  }
  const parsed = parseAndValidateCalendarDate(String(dateInput));
  if (parsed.valid) return parsed.displayDate;

  const clean = String(dateInput).trim().split(/[T ]/)[0].replace(/\//g, '-');
  const parts = clean.split('-');
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[0]}`;
    } else if (parts[2].length === 4) {
      return `${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[2]}`;
    }
  }
  return clean;
}

/**
 * Converts DD-MM-YYYY (or DDMMYYYY / YYYY-MM-DD) to standard YYYY-MM-DD.
 */
export function formatToYYYYMMDD(dateInput: string): string {
  if (!dateInput) return '';
  const parsed = parseAndValidateCalendarDate(dateInput);
  if (parsed.valid) return parsed.isoDate;

  const clean = dateInput.trim().split(/[T ]/)[0].replace(/\//g, '-');
  const parts = clean.split('-');
  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return clean;
}

/**
 * Parses YYYY-MM-DD (or DD-MM-YYYY) into a safe noon local Date to prevent DST drift.
 */
export function parseDate(dateStr: string): Date {
  const iso = formatToYYYYMMDD(dateStr);
  const [yearStr, monthStr, dayStr] = iso.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;
  const day = parseInt(dayStr, 10);
  return new Date(year, month, day, 12, 0, 0, 0);
}

/**
 * Resolves a birthday in a given calendar year safely (handles 29-02 on non-leap years -> 01-03).
 */
export function resolveBirthdayDate(calendarYear: number, birthMonth: number, birthDay: number): Date {
  if (birthMonth === 2 && birthDay === 29 && !isLeapYear(calendarYear)) {
    return new Date(calendarYear, 2, 1, 12, 0, 0, 0); // March 1 in non-leap years
  }
  return new Date(calendarYear, birthMonth - 1, birthDay, 12, 0, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

export function addYears(date: Date, years: number): Date {
  const result = new Date(date.getTime());
  result.setFullYear(result.getFullYear() + years);
  return result;
}
