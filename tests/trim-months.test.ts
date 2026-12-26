import { describe, expect, it } from "vitest";
import { trimLeadingEmptyMonths } from "../lib/finance";

function month(label: string, income: number) {
  return { month: label, label, income, expense: 0, balance: income };
}

describe("trimLeadingEmptyMonths", () => {
  it("bỏ các tháng trống ở đầu", () => {
    const rows = [month("10", 0), month("11", 5), month("12", 7)];
    expect(trimLeadingEmptyMonths(rows).map((row) => row.month))
      .toEqual(["11", "12"]);
  });

  it("giữ tháng trống nằm giữa", () => {
    const rows = [month("10", 5), month("11", 0), month("12", 7)];
    expect(trimLeadingEmptyMonths(rows)).toHaveLength(3);
  });

  it("luôn giữ ít nhất 2 tháng", () => {
    const rows = [month("10", 0), month("11", 0), month("12", 7)];
    expect(trimLeadingEmptyMonths(rows).map((row) => row.month))
      .toEqual(["11", "12"]);
  });

  it("giữ nguyên khi chưa có giao dịch nào", () => {
    const rows = [month("11", 0), month("12", 0)];
    expect(trimLeadingEmptyMonths(rows)).toEqual(rows);
  });
});