import { describe, expect, it } from "vitest";

import { spendingByCategory } from "../lib/finance";

describe("spendingByCategory", () => {
  it("returns an empty array for no transactions", () => {
    expect(spendingByCategory([])).toEqual([]);
  });

  it("ignores income transactions", () => {
    expect(
      spendingByCategory([
        {
          type: "INCOME",
          category: "SALARY",
          amount: 6000000,
        },
      ]),
    ).toEqual([]);
  });

  it("combines expenses in the same category", () => {
    expect(
      spendingByCategory([
        {
          type: "EXPENSE",
          category: "FOOD",
          amount: 50000,
        },
        {
          type: "EXPENSE",
          category: "FOOD",
          amount: 30000,
        },
      ]),
    ).toEqual([
      {
        category: "FOOD",
        amount: 80000,
      },
    ]);
  });

  it("sorts categories by total spending", () => {
    expect(
      spendingByCategory([
        {
          type: "EXPENSE",
          category: "FOOD",
          amount: 50000,
        },
        {
          type: "EXPENSE",
          category: "TRANSPORT",
          amount: 100000,
        },
        {
          type: "INCOME",
          category: "FOOD",
          amount: 200000,
        },
      ]),
    ).toEqual([
      {
        category: "TRANSPORT",
        amount: 100000,
      },
      {
        category: "FOOD",
        amount: 50000,
      },
    ]);
  });
});