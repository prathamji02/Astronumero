import { Router } from 'express';
import type { Request, Response } from 'express';
import {
  calculateBasicNumber,
  calculateNatalGrid,
  calculateMahadashaPeriods,
  getActiveMahadasha,
  calculatePersonalYearForBirthday,
  getActivePersonalYear,
  calculatePratyantarPeriods,
  getActivePratyantar,
  calculateDayLord,
  calculateAnnualGrid,
  calculateDailyGrid,
  calculateHundredYearTimeline,
  formatDate,
  parseAndValidateCalendarDate,
} from '../../../../shared/src/index.ts';
import { requireAuth } from '../../middleware/auth.ts';
import { requireEntitlement } from '../../middleware/entitlements.ts';

export const numerologyRouter = Router();

/**
 * POST /api/numerology/calculate
 * Generates the full numerology suite for a person and target date/year.
 * Accepts both DD-MM-YYYY and YYYY-MM-DD inputs and validates strict calendar accuracy.
 */
numerologyRouter.post('/calculate', (req: Request, res: Response): void => {
  const { fullName, dateOfBirth, timeOfBirth, placeOfBirth, targetDate, targetYear } = req.body;

  if (!fullName || !dateOfBirth) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'fullName and dateOfBirth are required.' });
    return;
  }

  const dobCheck = parseAndValidateCalendarDate(String(dateOfBirth));
  if (!dobCheck.valid) {
    res.status(400).json({ error: 'INVALID_DATE', message: dobCheck.error });
    return;
  }

  const rawTargetDate = targetDate ? String(targetDate) : formatDate(new Date());
  const targetCheck = parseAndValidateCalendarDate(rawTargetDate);
  if (!targetCheck.valid) {
    res.status(400).json({ error: 'INVALID_TARGET_DATE', message: targetCheck.error });
    return;
  }

  const normalizedDob = dobCheck.isoDate;
  const effectiveTargetDate = targetCheck.isoDate;

  if (effectiveTargetDate < normalizedDob) {
    res.status(400).json({
      error: 'INVALID_DATE_RANGE',
      message: `Target analysis date (${targetCheck.displayDate}) cannot be earlier than Date of Birth (${dobCheck.displayDate}).`,
    });
    return;
  }

  try {
    const natalResult = calculateNatalGrid({
      fullName: String(fullName).trim(),
      dateOfBirth: normalizedDob,
      timeOfBirth,
      placeOfBirth,
    });

    // Cover at least 100 years or target age + 10 so historical >100yr charts remain exact
    const ageSpanYears = Math.max(100, targetCheck.year - dobCheck.year + 10);
    const mahadashaPeriods = calculateMahadashaPeriods(normalizedDob, natalResult.basicNumber, ageSpanYears);

    const activeMahadasha = getActiveMahadasha(mahadashaPeriods, effectiveTargetDate) || mahadashaPeriods[0];

    const activePersonalYear = targetYear
      ? calculatePersonalYearForBirthday(normalizedDob, parseInt(String(targetYear), 10))
      : getActivePersonalYear(normalizedDob, effectiveTargetDate);

    const pratyantarPeriods = calculatePratyantarPeriods(
      activePersonalYear.startDate,
      activePersonalYear.endDate,
      activePersonalYear.personalYearNumber
    );

    const activePratyantar = getActivePratyantar(pratyantarPeriods, effectiveTargetDate);

    const dayLord =
      activePratyantar && !activePratyantar.isBlank && activePratyantar.pratyantarNumber !== null
        ? calculateDayLord(effectiveTargetDate, activePratyantar.pratyantarNumber)
        : null;

    const annualGrid = calculateAnnualGrid(
      natalResult.grid,
      activeMahadasha.number,
      activePersonalYear.personalYearNumber,
      activePersonalYear.startDate,
      activePersonalYear.endDate
    );

    const dailyGrid = calculateDailyGrid(
      natalResult.grid,
      activeMahadasha.number,
      activePersonalYear.personalYearNumber,
      activePratyantar?.pratyantarNumber ?? null,
      dayLord?.dayLordNumber ?? null,
      effectiveTargetDate,
      dayLord?.weekday ?? 'Unknown'
    );

    res.json({
      success: true,
      data: {
        birthInput: { fullName: String(fullName).trim(), dateOfBirth: normalizedDob, timeOfBirth, placeOfBirth },
        targetDate: effectiveTargetDate,
        natal: natalResult,
        mahadasha: {
          periods: mahadashaPeriods,
          active: activeMahadasha,
        },
        personalYear: activePersonalYear,
        pratyantar: {
          periods: pratyantarPeriods,
          active: activePratyantar,
        },
        dayLord,
        annualGrid,
        dailyGrid,
      },
    });
  } catch (err: any) {
    res.status(400).json({ error: 'CALCULATION_ERROR', message: err.message });
  }
});

/**
 * POST /api/numerology/timeline
 * Generates the full 100-Year Timeline.
 */
numerologyRouter.post('/timeline', requireAuth, requireEntitlement('allow_100_year_timeline'), (req: Request, res: Response): void => {
  const { dateOfBirth, basicNumber } = req.body;

  if (!dateOfBirth) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'dateOfBirth is required.' });
    return;
  }

  const dobCheck = parseAndValidateCalendarDate(String(dateOfBirth));
  if (!dobCheck.valid) {
    res.status(400).json({ error: 'INVALID_DATE', message: dobCheck.error });
    return;
  }

  try {
    const resolvedBasicNumber = basicNumber || calculateBasicNumber(dobCheck.day);
    const timeline = calculateHundredYearTimeline(dobCheck.isoDate, resolvedBasicNumber);

    res.json({
      success: true,
      timeline,
    });
  } catch (err: any) {
    res.status(400).json({ error: 'CALCULATION_ERROR', message: err.message });
  }
});
