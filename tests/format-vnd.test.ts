// 4.1. Bổ sung Unit Test cho formatVND
import { describe, expect, it } from "vitest";
import { formatVND } from "../lib/finance";

describe("formatVND", () => {
  it("formats a positive VND amount", () => {
    expect(
      formatVND(250000).replace(/\s/g, " ")
    ).toBe("250.000 ₫");
  });

  it("formats zero correctly", () => {
    expect(
      formatVND(0).replace(/\s/g, " ")
    ).toBe("0 ₫");
  });

  it("formats a negative VND amount", () => {
    expect(
      formatVND(-250000).replace(/\s/g, " ")
    ).toBe("-250.000 ₫");
  });
});