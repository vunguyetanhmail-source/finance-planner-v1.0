import { describe, expect, it } from "vitest";
import {
  createMonthlyReport,
  getMonthlyReportRange,
  getSpendingTrend,
} from "../lib/finance";

const now = new Date("2026-12-21T05:00:00Z");

describe("getMonthlyReportRange", () => {
  it("includes six calendar months in Vietnam time", () => {
    expect(getMonthlyReportRange(now)).toEqual({
      gte: new Date("2026-06-30T17:00:00Z"),
      lt: new Date("2026-12-31T17:00:00Z"),
    });
  });

  it("crosses the year boundary using Vietnam time", () => {
    expect(getMonthlyReportRange(new Date("2026-12-31T17:00:00Z"))).toEqual({
      gte: new Date("2026-07-31T17:00:00Z"),
      lt: new Date("2027-01-31T17:00:00Z"),
    });
  });
});

describe("createMonthlyReport", () => {
  it("fills all six months with zeros when there are no transactions", () => {
    const rows = createMonthlyReport([], now);
    expect(rows.map((row) => row.month)).toEqual([
      "2026-07", "2026-08", "2026-09",
      "2026-10", "2026-11", "2026-12",
    ]);
    expect(rows.every((row) =>
      row.income === 0 && row.expense === 0 && row.balance === 0,
    )).toBe(true);
  });

  it("keeps months in order across years", () => {
    const rows = createMonthlyReport([], new Date("2026-12-31T17:00:00Z"));
    expect(rows.map((row) => row.label)).toEqual([
      "08/2026", "09/2026", "10/2026", "11/2026", "12/2026", "01/2027",
    ]);
  });

  it("adds transactions by type and calculates each month's net amount", () => {
    const rows = createMonthlyReport([
      { type: "INCOME", amount: 200000, date: new Date("2026-11-15T05:00:00Z") },
      { type: "EXPENSE", amount: 100000, date: new Date("2026-11-15T05:00:00Z") },
      { type: "INCOME", amount: 300000, date: new Date("2026-12-15T05:00:00Z") },
      { type: "EXPENSE", amount: 50000, date: new Date("2026-12-15T05:00:00Z") },
      { type: "EXPENSE", amount: 100000, date: new Date("2026-12-20T05:00:00Z") },
    ], now);

    expect(rows[4]).toMatchObject({ income: 200000, expense: 100000, balance: 100000 });
    expect(rows[5]).toMatchObject({ income: 300000, expense: 150000, balance: 150000 });
  });

  it("groups transactions at local midnight and excludes dates outside the window", () => {
    const rows = createMonthlyReport([
      { type: "EXPENSE", amount: 999, date: new Date("2026-06-30T16:59:59Z") },
      { type: "EXPENSE", amount: 10, date: new Date("2026-06-30T17:00:00Z") },
      { type: "EXPENSE", amount: 20, date: new Date("2026-11-30T16:59:59Z") },
      { type: "EXPENSE", amount: 30, date: new Date("2026-11-30T17:00:00Z") },
      { type: "EXPENSE", amount: 999, date: new Date("2026-12-31T17:00:00Z") },
    ], now);
    expect(rows.map((row) => row.expense)).toEqual([10, 0, 0, 0, 20, 30]);
  });

  it("can have a negative monthly net amount", () => {
    const rows = createMonthlyReport([
      { type: "EXPENSE", amount: 10000, date: now },
    ], now);
    expect(rows[5].balance).toBe(-10000);
  });
});

describe("getSpendingTrend", () => {
  it("calculates a spending increase", () => {
    expect(getSpendingTrend(150000, 100000)).toEqual({
      difference: 50000, changeRatio: 0.5,
    });
  });

  it("calculates a spending decrease", () => {
    expect(getSpendingTrend(50000, 100000)).toEqual({
      difference: -50000, changeRatio: -0.5,
    });
  });

  it("calculates no change", () => {
    expect(getSpendingTrend(100000, 100000)).toEqual({
      difference: 0, changeRatio: 0,
    });
  });

  it("does not divide by zero", () => {
    expect(getSpendingTrend(50000, 0)).toEqual({
      difference: 50000, changeRatio: null,
    });
    expect(getSpendingTrend(0, 0)).toEqual({
      difference: 0, changeRatio: null,
    });
  });
});
