import { describe, expect, it } from "vitest";
import {
  getNewSavingsMilestones,
} from "../lib/finance";

describe("getNewSavingsMilestones", () => {
  const cases: [number, number, number, number[]][] = [
    [-100_000, 1_000_000, 0, []],
    [499_999, 1_000_000, 0, []],
    [500_000, 1_000_000, 0, [50]],
    [749_999, 1_000_000, 50, []],
    [750_000, 1_000_000, 50, [75]],
    [1_000_000, 1_000_000, 75, [100]],
    [1_500_000, 1_000_000, 0, [50, 75, 100]],
    [1_000_000, 1_000_000, 100, []],
    [400_000, 1_000_000, 75, []],
    [1_000_000, 0, 0, []],
  ];

  it.each(cases)(
    "balance=%i, cost=%i, last=%i returns %j",
    (balance, cost, lastNotified, expected) => {
      expect(
        getNewSavingsMilestones(
          balance,
          cost,
          lastNotified,
        ),
      ).toEqual(expected);
    },
  );
});