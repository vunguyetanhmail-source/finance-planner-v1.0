import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  groupBy: vi.fn(),
  findMany: vi.fn(),
  updateMany: vi.fn(),
}));

vi.mock("../lib/dal", () => ({
  requireUser: mocks.requireUser,
}));

vi.mock("../lib/prisma", () => ({
  prisma: {
    transaction: {
      groupBy: mocks.groupBy,
    },
    wishlistItem: {
      findMany: mocks.findMany,
      updateMany: mocks.updateMany,
    },
  },
}));

import {
  checkSavingsMilestones,
} from "../app/notifications/actions";

const item = {
  id: "wishlist-1",
  name: "Laptop",
  cost: 1_000_000,
  lastNotifiedMilestone: 0,
};

beforeEach(() => {
  vi.resetAllMocks();

  mocks.requireUser.mockResolvedValue({
    id: "session-user",
  });

  mocks.groupBy.mockResolvedValue([
    {
      type: "INCOME",
      _sum: { amount: 1_000_000 },
    },
    {
      type: "EXPENSE",
      _sum: { amount: 250_000 },
    },
  ]);

  mocks.findMany.mockResolvedValue([item]);

  mocks.updateMany.mockResolvedValue({
    count: 1,
  });
});

describe("checkSavingsMilestones", () => {
  it("checks and records milestones for the session user", async () => {
    const result = await checkSavingsMilestones();

    expect(mocks.groupBy).toHaveBeenCalledWith({
      by: ["type"],
      where: {
        userId: "session-user",
      },
      _sum: {
        amount: true,
      },
    });

    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "session-user",
          lastNotifiedMilestone: {
            lt: 100,
          },
        },
      }),
    );

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: {
        id: "wishlist-1",
        userId: "session-user",
        cost: 1_000_000,
        lastNotifiedMilestone: 0,
      },
      data: {
        lastNotifiedMilestone: 75,
      },
    });

    expect(result).toEqual([
      {
        itemId: "wishlist-1",
        name: "Laptop",
        milestones: [50, 75],
      },
    ]);
  });

  it("does not repeat notified milestones", async () => {
    mocks.findMany.mockResolvedValue([
      {
        ...item,
        lastNotifiedMilestone: 75,
      },
    ]);

    expect(
      await checkSavingsMilestones(),
    ).toEqual([]);

    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("handles an empty wishlist", async () => {
    mocks.findMany.mockResolvedValue([]);

    expect(
      await checkSavingsMilestones(),
    ).toEqual([]);

    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("does not notify if another request already updated the item", async () => {
    mocks.updateMany.mockResolvedValue({
      count: 0,
    });

    expect(
      await checkSavingsMilestones(),
    ).toEqual([]);
  });

  it("rejects unauthenticated requests", async () => {
    const error = new Error("NEXT_REDIRECT");

    mocks.requireUser.mockRejectedValueOnce(error);

    await expect(
      checkSavingsMilestones(),
    ).rejects.toBe(error);

    expect(mocks.groupBy).not.toHaveBeenCalled();
    expect(mocks.findMany).not.toHaveBeenCalled();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("handles database read failures", async () => {
    mocks.groupBy.mockRejectedValue(
      new Error("Database unavailable"),
    );

    expect(
      await checkSavingsMilestones(),
    ).toEqual([]);

    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("continues checking other items if one update fails", async () => {
    mocks.findMany.mockResolvedValue([
      item,
      {
        ...item,
        id: "wishlist-2",
        name: "Tai nghe",
      },
    ]);

    mocks.updateMany
      .mockRejectedValueOnce(
        new Error("Database unavailable"),
      )
      .mockResolvedValueOnce({
        count: 1,
      });

    expect(
      await checkSavingsMilestones(),
    ).toEqual([
      {
        itemId: "wishlist-2",
        name: "Tai nghe",
        milestones: [50, 75],
      },
    ]);
  });
});