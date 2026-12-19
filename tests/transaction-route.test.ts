import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("../lib/dal", () => ({
  getSession: mocks.getSession,
}));

vi.mock("../lib/prisma", () => ({
  prisma: {
    transaction: {
      findMany: mocks.findMany,
    },
  },
}));

import { GET } from "../app/api/transactions/route";
import { getDateRange } from "../lib/finance";

function makeRequest(query = "") {
  return new Request(
    `http://localhost:3000/api/transactions${query}`,
  );
}

beforeEach(() => {
  vi.resetAllMocks();

  mocks.getSession.mockResolvedValue({
    user: { id: "session-user" },
  });

  mocks.findMany.mockResolvedValue([]);
});

describe("GET /api/transactions", () => {
  it("returns 401 when unauthenticated", async () => {
    mocks.getSession.mockResolvedValue(null);

    const response = await GET(makeRequest());

    expect(response.status).toBe(401);
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it.each([
    "?range=invalid",
    "?type=invalid",
    "?category=invalid",
  ])("rejects invalid filters: %s", async (query) => {
    const response = await GET(makeRequest(query));

    expect(response.status).toBe(400);
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("uses the session user and ignores client userId", async () => {
    const response = await GET(
      makeRequest(
        "?range=all&type=EXPENSE&category=FOOD&userId=another-user",
      ),
    );

    expect(response.status).toBe(200);

    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "session-user",
          date: undefined,
          type: "EXPENSE",
          category: "FOOD",
        },
      }),
    );

    expect(
      response.headers.get("Cache-Control"),
    ).toBe("private, no-store");
  });

  it("defaults to the current month", async () => {
    const response = await GET(makeRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);

    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "session-user",
          date: getDateRange("this-month"),
        }),
      }),
    );
  });

  it("returns 500 when the database fails", async () => {
    mocks.findMany.mockRejectedValue(
      new Error("Database unavailable"),
    );

    const response = await GET(makeRequest());

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "Không thể lấy dữ liệu giao dịch",
    });
  });
});