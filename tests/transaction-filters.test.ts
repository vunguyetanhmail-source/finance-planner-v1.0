import { describe, expect, it } from "vitest";

import { getDateRange } from "../lib/finance";

import {
  transactionFilterSchema,
} from "../lib/validation";

describe("getDateRange", () => {
  const now = new Date(
    "2026-12-12T12:00:00+07:00",
  );

  it("returns undefined for all time", () => {
    expect(
      getDateRange("all", now),
    ).toBeUndefined();
  });

  it("returns the current month in Vietnam", () => {
    expect(
      getDateRange("this-month", now),
    ).toEqual({
      gte: new Date(
        "2026-12-01T00:00:00+07:00",
      ),
      lt: new Date(
        "2027-01-01T00:00:00+07:00",
      ),
    });
  });

  it("returns the previous month", () => {
    expect(
      getDateRange("last-month", now),
    ).toEqual({
      gte: new Date(
        "2026-11-01T00:00:00+07:00",
      ),
      lt: new Date(
        "2026-12-01T00:00:00+07:00",
      ),
    });
  });

  it("handles the previous year in January", () => {
    const january = new Date(
      "2027-01-15T12:00:00+07:00",
    );

    expect(
      getDateRange("last-month", january),
    ).toEqual({
      gte: new Date(
        "2026-12-01T00:00:00+07:00",
      ),
      lt: new Date(
        "2027-01-01T00:00:00+07:00",
      ),
    });
  });

  it("uses Vietnam time at the month boundary", () => {
    const before = new Date(
      "2026-11-30T16:59:59Z",
    );

    const after = new Date(
      "2026-11-30T17:00:00Z",
    );

    expect(
      getDateRange("this-month", before)?.gte,
    ).toEqual(
      new Date("2026-11-01T00:00:00+07:00"),
    );

    expect(
      getDateRange("this-month", after)?.gte,
    ).toEqual(
      new Date("2026-12-01T00:00:00+07:00"),
    );
  });
});

describe("transactionFilterSchema", () => {
  it("defaults to the current month", () => {
    expect(
      transactionFilterSchema.parse({}),
    ).toEqual({
      range: "this-month",
    });
  });

  it("accepts combined filters", () => {
    const filters = {
      range: "last-month",
      type: "EXPENSE",
      category: "FOOD",
    };

    expect(
      transactionFilterSchema.parse(filters),
    ).toEqual(filters);
  });

  it.each([
    { range: "invalid" },
    { type: "invalid" },
    { category: "invalid" },
  ])("rejects invalid filter: %j", (input) => {
    expect(
      transactionFilterSchema.safeParse(input)
        .success,
    ).toBe(false);
  });

  it("falls back for repeated URL parameters", () => {
    const filters = transactionFilterSchema
      .catch({ range: "this-month" })
      .parse({
        type: ["INCOME", "EXPENSE"],
      });

    expect(filters).toEqual({
      range: "this-month",
    });
  });
});