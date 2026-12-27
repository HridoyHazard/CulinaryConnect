import { formatCurrency, formatDate, formatTime } from "./formatFunction";

describe("format helpers", () => {
  test("returns an em dash for missing or invalid dates", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatTime(undefined)).toBe("—");
  });

  test("formats a date and a plain 24-hour time", () => {
    expect(formatDate("2026-12-26T12:00:00.000Z")).toMatch(/2026/);
    expect(formatTime("19:05")).toMatch(/7:05/);
  });

  test("formats currency values", () => {
    expect(formatCurrency(78.06)).toBe("$78.06");
    expect(formatCurrency(undefined)).toBe("$0.00");
  });
});
