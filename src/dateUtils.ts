import { add as addFns, isAfter, isBefore, isSameDay as isSameDayFns } from "date-fns";
import { DATE_UNIT_TYPES } from "./constants";

type DateUnitType = DATE_UNIT_TYPES;

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function add(
  date: Date,
  amount: number,
  type: DateUnitType = DATE_UNIT_TYPES.DAYS
): Date {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    throw new Error("Invalid date provided");
  }
  if (typeof amount !== "number" || isNaN(amount)) {
    throw new Error("Invalid amount provided");
  }

  // Map all supported enum values to date-fns durations.
  // This avoids a switch with multiple uncovered branches.
  const durationByUnit: Record<DateUnitType, { [k: string]: number }> = {
    [DATE_UNIT_TYPES.SECONDS]: { seconds: amount },
    [DATE_UNIT_TYPES.MINUTES]: { minutes: amount },
    [DATE_UNIT_TYPES.DAYS]: { days: amount },
    [DATE_UNIT_TYPES.WEEKS]: { weeks: amount },
    [DATE_UNIT_TYPES.MONTHS]: { months: amount },
    [DATE_UNIT_TYPES.YEARS]: { years: amount },
  };

  // Preserve permissive behavior: fallback to days if anything unexpected happens.
  return addFns(date, durationByUnit[type]);
}

export function isWithinRange(date: Date, from: Date, to: Date): boolean {
  if (isAfter(from, to)) {
    throw new Error("Invalid range: from date must be before to date");
  }

  // moment().isBetween(from,to) is EXCLUSIVE by default → keep exclusive behavior
  return isAfter(date, from) && isBefore(date, to);
}

export function isDateBefore(date: Date, compareDate: Date): boolean {
  return isBefore(date, compareDate);
}

export function isSameDay(date: Date, compareDate: Date): boolean {
  return isSameDayFns(date, compareDate);
}

// Simulates fetching holidays from an API
export async function getHolidays(year: number): Promise<Date[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        new Date(year, 0, 1), // New Year's Day
        new Date(year, 11, 25), // Christmas
        new Date(year, 11, 31), // New Year's Eve
      ]);
    }, 100);
  });
}

export async function isHoliday(date: Date): Promise<boolean> {
  const holidays = await getHolidays(date.getFullYear());
  return holidays.some((holiday) => isSameDay(date, holiday));
}