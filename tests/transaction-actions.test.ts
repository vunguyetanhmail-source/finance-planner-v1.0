import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
  findUniqueOrThrow: vi.fn(),
  create: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("../lib/prisma", () => ({
  prisma: {
    user: {
      findUniqueOrThrow: mocks.findUniqueOrThrow,
    },
    transaction: {
      create: mocks.create,
    },
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

import { createTransaction } from "../app/transactions/actions";

function makeFormData() {
  const formData = new FormData();

  formData.set("type", "EXPENSE");
  formData.set("amount", "50000");
  formData.set("description", "Ăn trưa");
  formData.set("category", "FOOD");
  formData.set("date", "2026-12-12");

  return formData;
}

beforeEach(() => {
  vi.resetAllMocks();

  mocks.findUniqueOrThrow.mockResolvedValue({
    id: "demo-user",
  });

  mocks.create.mockResolvedValue({
    id: "transaction-1",
  });
});

describe("createTransaction", () => {
  it("rejects invalid input without accessing database", async () => {
    const formData = makeFormData();

    formData.set("amount", "-50000");

    const result = await createTransaction({}, formData);

    expect(result.ok).toBe(false);
    expect(result.errors?.amount).toBeDefined();

    expect(mocks.findUniqueOrThrow).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("creates a transaction for the demo user", async () => {
    const formData = makeFormData();

    const result = await createTransaction({}, formData);

    expect(result.ok).toBe(true);

    expect(mocks.findUniqueOrThrow).toHaveBeenCalledWith({
      where: {
        email: "demo@phy10615.vn",
      },
      select: {
        id: true,
      },
    });

    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        type: "EXPENSE",
        amount: 50000,
        description: "Ăn trưa",
        category: "FOOD",
        date: new Date("2026-12-12T12:00:00+07:00"),
        userId: "demo-user",
      },
    });
  });

  it("ignores userId supplied by the client", async () => {
    const formData = makeFormData();

    formData.set("userId", "another-user");

    await createTransaction({}, formData);

    expect(mocks.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: "demo-user",
      }),
    });
  });

  it("revalidates transactions and dashboard after creation", async () => {
    await createTransaction({}, makeFormData());

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/transactions");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/dashboard");
  });

  it("returns a failure message when database creation fails", async () => {
    mocks.create.mockRejectedValue(
      new Error("Database unavailable")
    );

    const result = await createTransaction(
      {},
      makeFormData(),
    );

    expect(result.ok).toBe(false);
    expect(result.message).toBeDefined();
    expect(result.values?.amount).toBe("50000");

    expect(mocks.revalidatePath)
      .not.toHaveBeenCalled();
  });
});