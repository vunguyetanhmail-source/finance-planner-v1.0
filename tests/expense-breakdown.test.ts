import { describe, expect, it } from "vitest";

import { createExpenseBreakdown } from "../lib/finance";

describe("createExpenseBreakdown", () => {
  it("handles an empty list", () => {
    expect(createExpenseBreakdown([])).toEqual({
      total: 0,
      rows: [],
    });
  });

  it("calculates percentages for multiple categories", () => {
    const result = createExpenseBreakdown([
      { category: "FOOD", amount: 75000 },
      { category: "TRANSPORT", amount: 25000 },
    ]);

    expect(result.total).toBe(100000);
    expect(result.rows[0].share).toBe(0.75);
    expect(result.rows[1].share).toBe(0.25);
  });

  it("returns 100 percent for one category", () => {
    const result = createExpenseBreakdown([
      { category: "FOOD", amount: 50000 },
    ]);

    expect(result.rows[0].share).toBe(1);
  });

  it("avoids division by zero", () => {
    const result = createExpenseBreakdown([
      { category: "FOOD", amount: 0 },
    ]);

    expect(result.total).toBe(0);
    expect(result.rows[0].share).toBe(0);
  });
});