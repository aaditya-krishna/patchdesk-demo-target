import { describe, expect, it } from "vitest";

import { addDays, formatDueDate, isValidDate, todayIn } from "../src/dates.js";
import { nextDueDate } from "../src/recurrence.js";

describe("dates", () => {
  it("validates calendar dates", () => {
    expect(isValidDate("2026-02-28")).toBe(true);
    expect(isValidDate("2028-02-29")).toBe(true);
    expect(isValidDate("2026-02-29")).toBe(false);
    expect(isValidDate("2026-3-1")).toBe(false);
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("computes today in a timezone", () => {
    const now = new Date("2026-03-10T02:00:00Z");
    expect(todayIn("UTC", now)).toBe("2026-03-10");
    expect(todayIn("America/Chicago", now)).toBe("2026-03-09");
  });

  it("formats due dates for display", () => {
    expect(formatDueDate("2026-03-10", "UTC")).toBe("Mar 10");
    expect(formatDueDate("2026-03-10", "Asia/Tokyo")).toBe("Mar 10");
  });
});

describe("recurrence", () => {
  it("computes daily, weekly, and monthly next due dates", () => {
    expect(nextDueDate("2026-03-10", { kind: "daily" })).toBe("2026-03-11");
    // Weekly recurrence is calendar arithmetic, so a DST change cannot move it.
    expect(nextDueDate("2026-03-02", { kind: "weekly" })).toBe("2026-03-09");
    expect(nextDueDate("2026-01-15", { kind: "monthly" })).toBe("2026-02-15");
  });
});
