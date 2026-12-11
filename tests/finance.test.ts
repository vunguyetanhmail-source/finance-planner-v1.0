import { describe, expect, it } from "vitest";
import { calculateBalance } from "../lib/finance";

describe("calculateBalance", () => {
  it("returns a positive balance when income exceeds expense", () => {
    expect(calculateBalance(5_000_000, 2_000_000))
      .toBe(3_000_000);
  });

  it("returns zero when income equals expense", () => {
    expect(calculateBalance(2_000_000, 2_000_000))
      .toBe(0);
  });

  it("returns a negative balance when expense exceeds income", () => {
    expect(calculateBalance(1_000_000, 2_000_000))
      .toBe(-1_000_000);
  });

  it("returns zero when there are no transactions", () => {
    expect(calculateBalance(0, 0))
      .toBe(0);
  });
});