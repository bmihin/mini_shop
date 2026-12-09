import { describe, expect, it } from "vitest";
import { centsToInput, money, parseCents } from "./format";

describe("format", () => {
  it("formats cents as dollars", () => {
    expect(money(123456)).toBe("$1,234.56");
  });

  it("parses decimal strings into integer cents", () => {
    expect(parseCents("12")).toBe(1200);
    expect(parseCents("12.5")).toBe(1250);
    expect(parseCents("0.07")).toBe(7);
    expect(parseCents("1.234")).toBeNull();
    expect(parseCents("-3")).toBeNull();
    expect(parseCents("abc")).toBeNull();
    expect(parseCents(null)).toBeNull();
  });

  it("round-trips for form inputs", () => {
    expect(centsToInput(2499)).toBe("24.99");
    expect(parseCents(centsToInput(2499))).toBe(2499);
  });
});
