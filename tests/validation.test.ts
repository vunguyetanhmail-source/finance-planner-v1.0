import { describe, expect, it } from "vitest";
import {
  transactionSchema,
  readValues,
} from "../lib/validation";

const validTransaction = {
  type: "EXPENSE",
  amount: "50000",
  description: "Ăn trưa",
  category: "FOOD",
  date: "2026-12-12",
};

describe("transactionSchema", () => {
  it("accepts a valid transaction", () => {
    const result =
      transactionSchema.safeParse(validTransaction);

    expect(result.success).toBe(true);
  });

  it("converts amount from string to number", () => {
    const result =
      transactionSchema.parse(validTransaction);

    expect(result.amount).toBe(50000);
  });

  it.each([
    "0",
    "-50000",
    "10.5",
    "",
    "abc",
    "2147483648",
  ])("rejects invalid amount: %s", (amount) => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      amount,
    });

    expect(result.success).toBe(false);
  });

  it("accepts the maximum PostgreSQL integer", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      amount: "2147483647",
    });

    expect(result.success).toBe(true);
  });

  it("trims description whitespace", () => {
    const result = transactionSchema.parse({
      ...validTransaction,
      description: "  Ăn trưa  ",
    });

    expect(result.description).toBe("Ăn trưa");
  });

  it("rejects a blank description", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      description: "   ",
    });

    expect(result.success).toBe(false);
  });

  it("accepts a description of 120 characters", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      description: "a".repeat(120),
    });

    expect(result.success).toBe(true);
  });

  it("rejects a description of 121 characters", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      description: "a".repeat(121),
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid transaction type", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      type: "UNKNOWN",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid category", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      category: "UNKNOWN",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid calendar date", () => {
    const result = transactionSchema.safeParse({
      ...validTransaction,
      date: "2026-02-30",
    });

    expect(result.success).toBe(false);
  });
});

describe("readValues", () => {
  it("extracts transaction fields from FormData", () => {
    const formData = new FormData();

    for (const [key, value] of
      Object.entries(validTransaction)) {
      formData.set(key, value);
    }

    expect(readValues(formData))
      .toEqual(validTransaction);
  });

  it("does not extract userId from client input", () => {
    const formData = new FormData();

    formData.set("userId", "another-user");

    expect(readValues(formData))
      .not.toHaveProperty("userId");
  });

  it("returns empty strings for missing fields", () => {
    const values = readValues(new FormData());

    expect(values.amount).toBe("");
    expect(values.description).toBe("");
  });
});