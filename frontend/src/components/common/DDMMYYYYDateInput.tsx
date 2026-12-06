import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  formatToDDMMYYYY,
  formatSpokenDate,
  getTodayISO,
  parseAndValidateCalendarDate,
} from '../../utils/dateFormat.ts';

interface Props {
  id: string;
  label: string;
  /** Value stored as YYYY-MM-DD (empty string if unset) */
  value: string;
  /** Callback receives normalized YYYY-MM-DD when valid, or empty string when cleared */
  onChange: (isoDate: string) => void;
  required?: boolean;
  disallowFuture?: boolean;
  showTodayButton?: boolean;
  hintText?: string;
}

/**
 * Universal DD-MM-YYYY Date Input:
 * - Behaves identically on Windows, macOS, Linux, iOS, and Android regardless of OS locale.
 * - Accepts typed 8 digits (e.g. 13081994 -> 13-08-1994), DD-MM-YYYY, or DD/MM/YYYY.
 * - Screen-reader friendly with live spoken date confirmation and accessible error reporting.
 */
export const DDMMYYYYDateInput: React.FC<Props> = ({
  id,
  label,
  value,
  onChange,
  required = false,
  disallowFuture = false,
  showTodayButton = false,
  hintText,
}) => {
  const [displayText, setDisplayText] = useState(() => (value ? formatToDDMMYYYY(value) : ''));
  const [touched, setTouched] = useState(false);

  // Sync outward value changes (e.g., loading saved profile or Today button)
  useEffect(() => {
    const formatted = value ? formatToDDMMYYYY(value) : '';
    setDisplayText((prev) => {
      if (formatted && parseAndValidateCalendarDate(prev).isoDate === value) {
        return prev;
      }
      return formatted;
    });
  }, [value]);

  const validateDisplay = (raw: string): { valid: boolean; isoDate: string; error?: string; spoken?: string } => {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { valid: !required, isoDate: '', error: required ? `${label} is required in DD-MM-YYYY format.` : undefined };
    }

    const parsed = parseAndValidateCalendarDate(trimmed);
    if (!parsed.valid) {
      return { valid: false, isoDate: '', error: parsed.error };
    }

    if (disallowFuture && parsed.isoDate > getTodayISO()) {
      return {
        valid: false,
        isoDate: '',
        error: `${label} cannot be in the future (today is ${formatToDDMMYYYY(getTodayISO())}).`,
      };
    }

    return {
      valid: true,
      isoDate: parsed.isoDate,
      spoken: formatSpokenDate(parsed.isoDate),
    };
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const isDeleting = raw.length < displayText.length;

    // Strip non-digit/non-separator characters
    const cleaned = raw.replace(/[^\d/-]/g, '').replace(/\//g, '-');
    const digitsOnly = cleaned.replace(/\D/g, '').slice(0, 8);

    let nextDisplay = cleaned;
    if (!isDeleting) {
      if (digitsOnly.length <= 2) {
        nextDisplay = digitsOnly.length === 2 && !cleaned.endsWith('-') ? `${digitsOnly}-` : digitsOnly;
      } else if (digitsOnly.length <= 4) {
        const rest = digitsOnly.slice(2);
        nextDisplay = rest.length === 2 ? `${digitsOnly.slice(0, 2)}-${rest}-` : `${digitsOnly.slice(0, 2)}-${rest}`;
      } else {
        nextDisplay = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
      }
    }

    setDisplayText(nextDisplay);

    if (digitsOnly.length === 0) {
      onChange('');
      return;
    }

    if (digitsOnly.length === 8) {
      const candidate = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
      const check = validateDisplay(candidate);
      if (check.valid && check.isoDate) {
        setDisplayText(candidate);
        onChange(check.isoDate);
      } else {
        onChange('');
      }
    } else if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(nextDisplay)) {
      const check = validateDisplay(nextDisplay);
      onChange(check.valid ? check.isoDate : '');
    } else {
      onChange('');
    }
  };

  const handleBlur = () => {
    setTouched(true);
    const digitsOnly = displayText.replace(/\D/g, '');
    if (digitsOnly.length === 8) {
      const normalized = `${digitsOnly.slice(0, 2)}-${digitsOnly.slice(2, 4)}-${digitsOnly.slice(4, 8)}`;
      setDisplayText(normalized);
      const check = validateDisplay(normalized);
      onChange(check.valid ? check.isoDate : '');
    }
  };

  const handleSetToday = () => {
    const todayIso = getTodayISO();
    setDisplayText(formatToDDMMYYYY(todayIso));
    setTouched(true);
    onChange(todayIso);
  };

  const status = validateDisplay(displayText);
  const digitsCount = displayText.replace(/\D/g, '').length;
  const showError = touched && !status.valid && Boolean(status.error);
  const showLiveError = digitsCount === 8 && !status.valid && Boolean(status.error);
  const isErrorVisible = showError || showLiveError;
  const isConfirmedValid = digitsCount === 8 && status.valid && Boolean(status.spoken);

  const hintId = `${id}-format-hint`;
  const feedbackId = `${id}-live-feedback`;

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label
          htmlFor={id}
          className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300"
        >
          {label} (DD-MM-YYYY) {required && <span className="text-rose-500" aria-hidden="true">*</span>}
        </label>
        {showTodayButton && (
          <button
            type="button"
            onClick={handleSetToday}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-400 rounded px-1"
            aria-label={`Set ${label} to today (${formatSpokenDate(getTodayISO())})`}
          >
            Use Today
          </button>
        )}
      </div>

      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required={required}
          aria-required={required}
          aria-invalid={isErrorVisible}
          aria-describedby={`${hintId} ${feedbackId}`}
          maxLength={10}
          value={displayText}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder="DD-MM-YYYY (e.g. 13-08-1994)"
          className={`w-full pl-3.5 pr-10 py-2.5 bg-slate-50 dark:bg-navy-950 border rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm font-mono outline-none focus-visible:ring-2 transition ${
            isErrorVisible
              ? 'border-rose-500 focus:border-rose-500 focus-visible:ring-rose-400'
              : 'border-slate-300 dark:border-navy-700 focus:border-emerald-500 focus-visible:ring-emerald-400'
          }`}
        />
        <Calendar className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" aria-hidden="true" />
      </div>

      <span id={hintId} className="sr-only">
        {hintText || 'Enter 8 digits in day, month, year order. Example: 13 08 1994 for 13 August 1994.'}
      </span>

      <div id={feedbackId} className="mt-1 min-h-[18px]" aria-live="polite">
        {isErrorVisible && (
          <p role="alert" className="text-[11px] sm:text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span>{status.error}</span>
          </p>
        )}
        {isConfirmedValid && !isErrorVisible && (
          <p className="text-[11px] sm:text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span>Confirmed: {status.spoken}</span>
          </p>
        )}
      </div>
    </div>
  );
};
