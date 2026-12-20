import { describe, expect, it } from "vitest";
import { wishlistProgress } from "../lib/finance";

describe("wishlistProgress", () => {
  it.each([
    [0, 1_000_000, 0],
    [-500_000, 1_000_000, 0],
    [500_000, 1_000_000, 50],
    [2_999_999, 4_000_000, 74],
    [1_000_000, 1_000_000, 100],
    [2_000_000, 1_000_000, 100],
    [1_000_000, 0, 0],
  ])(
    "balance=%i, cost=%i returns %i%%",
    (balance, cost, expected) => {
      expect(wishlistProgress(balance, cost))
        .toBe(expected);
    },
  );
});