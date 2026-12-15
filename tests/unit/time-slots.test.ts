import { describe, expect, it } from "bun:test";
import { ApiError } from "../../apps/backend/src/lib/errors";
import { parseDateOnlyUtc } from "../../apps/backend/src/utils/date";
import {
  areSlotsContiguous,
  formatMinutesToTime,
  generateOperationalSlots,
  parseTimeToMinutes,
  validateRequestedSlots,
} from "../../apps/backend/src/utils/timeSlots";

describe("timeSlots utils", () => {
  it("parses valid HH:MM strings and rejects invalid ones", () => {
    expect(parseTimeToMinutes("09:00")).toBe(540);
    expect(parseTimeToMinutes("23:59")).toBe(1439);
    expect(parseTimeToMinutes(" 00:30 ")).toBe(30);

    expect(parseTimeToMinutes("24:00")).toBeNull();
    expect(parseTimeToMinutes("09:60")).toBeNull();
    expect(parseTimeToMinutes("invalid")).toBeNull();
  });

  it("formats minutes back to HH:MM", () => {
    expect(formatMinutesToTime(0)).toBe("00:00");
    expect(formatMinutesToTime(540)).toBe("09:00");
    expect(formatMinutesToTime(1110)).toBe("18:30");
  });

  it("generates 1-hour operational slots and handles invalid ranges", () => {
    const slots = generateOperationalSlots("09:00", "12:00");
    expect(slots).toEqual([
      { startTime: "09:00", endTime: "10:00" },
      { startTime: "10:00", endTime: "11:00" },
      { startTime: "11:00", endTime: "12:00" },
    ]);

    expect(generateOperationalSlots("18:00", "09:00")).toEqual([]);
    expect(generateOperationalSlots("09:00", "09:00")).toEqual([]);
  });

  it("checks slot contiguity correctly", () => {
    expect(
      areSlotsContiguous([
        { startTime: "09:00", endTime: "10:00" },
        { startTime: "10:00", endTime: "11:00" },
      ]),
    ).toBe(true);

    expect(
      areSlotsContiguous([
        { startTime: "09:00", endTime: "10:00" },
        { startTime: "11:00", endTime: "12:00" },
      ]),
    ).toBe(false);
  });

  it("validates requested slots (empty, duplicate, out-of-hours, contiguous)", () => {
    expect(validateRequestedSlots([], "09:00", "18:00").valid).toBe(false);

    const dup = validateRequestedSlots(
      [
        { startTime: "09:00", endTime: "10:00" },
        { startTime: "09:00", endTime: "10:00" },
      ],
      "09:00",
      "18:00",
    );
    expect(dup.valid).toBe(false);

    const outOfHours = validateRequestedSlots(
      [{ startTime: "18:00", endTime: "19:00" }],
      "09:00",
      "18:00",
    );
    expect(outOfHours.valid).toBe(false);

    const nonContiguous = validateRequestedSlots(
      [
        { startTime: "09:00", endTime: "10:00" },
        { startTime: "11:00", endTime: "12:00" },
      ],
      "09:00",
      "18:00",
      { requireContiguous: true },
    );
    expect(nonContiguous.valid).toBe(false);

    const validSorted = validateRequestedSlots(
      [
        { startTime: "10:00", endTime: "11:00" },
        { startTime: "09:00", endTime: "10:00" },
      ],
      "09:00",
      "18:00",
      { requireContiguous: true },
    );
    expect(validSorted.valid).toBe(true);
    expect(validSorted.normalizedSlots).toEqual([
      { startTime: "09:00", endTime: "10:00" },
      { startTime: "10:00", endTime: "11:00" },
    ]);
  });
});

describe("parseDateOnlyUtc", () => {
  it("parses valid YYYY-MM-DD to UTC midnight", () => {
    const parsed = parseDateOnlyUtc("2026-12-15");
    expect(parsed.toISOString()).toBe("2026-12-15T00:00:00.000Z");
  });

  it("throws ApiError 400 on invalid format or nonexistent calendar date", () => {
    expect(() => parseDateOnlyUtc("15-12-2026")).toThrow(ApiError);
    expect(() => parseDateOnlyUtc("2026-02-30")).toThrow(ApiError);
  });
});
