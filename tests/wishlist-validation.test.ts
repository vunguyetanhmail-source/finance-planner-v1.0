import { describe, expect, it } from "vitest";
import {
  wishlistSchema,
  readWishlistValues,
} from "../lib/wishlist-validation";

const validItem = {
  name: "Laptop",
  cost: "20000000",
  priority: "HIGH",
};

describe("wishlistSchema", () => {
  it("accepts and normalizes valid input", () => {
    const result = wishlistSchema.parse({
      ...validItem,
      name: "  Laptop  ",
    });

    expect(result.name).toBe("Laptop");
    expect(result.cost).toBe(20_000_000);
  });

  it.each(["LOW", "MEDIUM", "HIGH"])(
    "accepts priority %s",
    (priority) => {
      expect(
        wishlistSchema.safeParse({
          ...validItem,
          priority,
        }).success,
      ).toBe(true);
    },
  );

  it.each([
    "0",
    "-100",
    "10.5",
    "",
    "abc",
    "2147483648",
  ])("rejects invalid cost %s", (cost) => {
    expect(
      wishlistSchema.safeParse({
        ...validItem,
        cost,
      }).success,
    ).toBe(false);
  });

  it.each(["   ", "a".repeat(121)])(
    "rejects invalid name",
    (name) => {
      expect(
        wishlistSchema.safeParse({
          ...validItem,
          name,
        }).success,
      ).toBe(false);
    },
  );

  it("rejects an invalid priority", () => {
    expect(
      wishlistSchema.safeParse({
        ...validItem,
        priority: "UNKNOWN",
      }).success,
    ).toBe(false);
  });

  it("accepts the maximum PostgreSQL integer", () => {
    expect(
      wishlistSchema.safeParse({
        ...validItem,
        cost: "2147483647",
      }).success,
    ).toBe(true);
  });
});

describe("readWishlistValues", () => {
  it("ignores userId supplied by the client", () => {
    const data = new FormData();

    data.set("userId", "another-user");

    expect(readWishlistValues(data))
      .not.toHaveProperty("userId");
  });
});