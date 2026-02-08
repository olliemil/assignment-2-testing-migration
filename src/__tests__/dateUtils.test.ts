import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getCurrentYear,
  add,
  isWithinRange,
  isDateBefore,
  isSameDay,
  getHolidays,
  isHoliday,
} from "../dateUtils";
import { DATE_UNIT_TYPES } from "../constants";

describe("dateUtils", () => {
  describe("getCurrentYear", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("returns the current year based on system time (mocked)", () => {
      vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
      expect(getCurrentYear()).toBe(2026);

      vi.setSystemTime(new Date("1999-12-31T23:59:59Z"));
      expect(getCurrentYear()).toBe(1999);
    });
  });

  describe("add", () => {
    it("adds days by default", () => {
      const d = new Date(2026, 0, 1); // Jan 1, 2026 (local time)
      const result = add(d, 5);
      expect(result).toBeInstanceOf(Date);
      expect(result.getFullYear()).toBe(2026);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(6);
    });

    it("adds using the provided unit type", () => {
      const d = new Date(2026, 0, 1);
      const result = add(d, 2, DATE_UNIT_TYPES.MONTHS);
      expect(result.getFullYear()).toBe(2026);
      expect(result.getMonth()).toBe(2); // March (0=Jan, 1=Feb, 2=Mar)
      expect(result.getDate()).toBe(1);
    });

    it("supports negative amounts (subtracts)", () => {
      const d = new Date(2026, 0, 10);
      const result = add(d, -3, DATE_UNIT_TYPES.DAYS);
      expect(result.getFullYear()).toBe(2026);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(7);
    });

    it("throws for invalid date input", () => {
      // not a Date
      // @ts-expect-error testing runtime validation
      expect(() => add("2026-01-01", 1)).toThrow("Invalid date provided");

      // invalid Date object
      expect(() => add(new Date("not-a-date"), 1)).toThrow("Invalid date provided");
    });

    it("throws for invalid amount input", () => {
      // @ts-expect-error testing runtime validation
      expect(() => add(new Date(), "1")).toThrow("Invalid amount provided");
      expect(() => add(new Date(), NaN)).toThrow("Invalid amount provided");
    });
  });

  describe("isWithinRange", () => {
    it("throws if from is after to", () => {
      const from = new Date(2026, 0, 10);
      const to = new Date(2026, 0, 1);
      const date = new Date(2026, 0, 5);

      expect(() => isWithinRange(date, from, to)).toThrow(
        "Invalid range: from date must be before to date"
      );
    });

    it("returns true if date is strictly between from and to (exclusive boundaries)", () => {
      const from = new Date(2026, 0, 1);
      const to = new Date(2026, 0, 10);

      expect(isWithinRange(new Date(2026, 0, 5), from, to)).toBe(true);
    });

    it("returns false if date is exactly on the boundary (exclusive)", () => {
      const from = new Date(2026, 0, 1);
      const to = new Date(2026, 0, 10);

      expect(isWithinRange(new Date(2026, 0, 1), from, to)).toBe(false);
      expect(isWithinRange(new Date(2026, 0, 10), from, to)).toBe(false);
    });

    it("returns false if date is outside the range", () => {
      const from = new Date(2026, 0, 1);
      const to = new Date(2026, 0, 10);

      expect(isWithinRange(new Date(2025, 11, 31), from, to)).toBe(false);
      expect(isWithinRange(new Date(2026, 0, 11), from, to)).toBe(false);
    });
  });

  describe("isDateBefore", () => {
    it("returns true if date is before compareDate", () => {
      expect(isDateBefore(new Date(2026, 0, 1), new Date(2026, 0, 2))).toBe(true);
    });

    it("returns false if date is same or after compareDate", () => {
      expect(isDateBefore(new Date(2026, 0, 2), new Date(2026, 0, 2))).toBe(false);
      expect(isDateBefore(new Date(2026, 0, 3), new Date(2026, 0, 2))).toBe(false);
    });
  });

  describe("isSameDay", () => {
    it("returns true for same calendar day even if time differs", () => {
      const a = new Date(2026, 0, 1, 0, 0, 0);
      const b = new Date(2026, 0, 1, 23, 59, 59);
      expect(isSameDay(a, b)).toBe(true);
    });

    it("returns false for different days", () => {
      const a = new Date(2026, 0, 1, 23, 59, 59);
      const b = new Date(2026, 0, 2, 0, 0, 0);
      expect(isSameDay(a, b)).toBe(false);
    });
  });

  describe("getHolidays", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("resolves with the expected holiday dates for a year (async)", async () => {
      const promise = getHolidays(2026);

      // nothing resolves until timer runs
      vi.advanceTimersByTime(100);

      const holidays = await promise;
      expect(Array.isArray(holidays)).toBe(true);
      expect(holidays).toHaveLength(3);

      // verify specific days (local time Date constructor used in implementation)
      expect(holidays[0]).toEqual(new Date(2026, 0, 1));
      expect(holidays[1]).toEqual(new Date(2026, 11, 25));
      expect(holidays[2]).toEqual(new Date(2026, 11, 31));
    });
  });

  describe("isHoliday", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("returns true for a holiday date", async () => {
      const promise = isHoliday(new Date(2026, 11, 25, 12, 0, 0)); // Christmas midday
      vi.advanceTimersByTime(100);
      await expect(promise).resolves.toBe(true);
    });

    it("returns false for a non-holiday date", async () => {
      const promise = isHoliday(new Date(2026, 6, 1)); // July 1
      vi.advanceTimersByTime(100);
      await expect(promise).resolves.toBe(false);
    });
  });
});