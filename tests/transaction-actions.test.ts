import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  create: vi.fn(),
  revalidatePath: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("../lib/prisma", () => ({
  prisma: {
    transaction: {
      create: mocks.create,
      updateMany: mocks.updateMany,
      deleteMany: mocks.deleteMany,
    },
  },
}));

vi.mock("../lib/dal", () => ({
  requireUser: mocks.requireUser,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

import { createTransaction, updateTransaction, deleteTransaction } from "../app/transactions/actions";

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

  mocks.requireUser.mockResolvedValue({
    id: "session-user",
  });

  mocks.create.mockResolvedValue({
    id: "transaction-1",
  });

  mocks.updateMany.mockResolvedValue({ count: 1 });

  mocks.deleteMany.mockResolvedValue({ count: 1 });
});

describe("createTransaction", () => {
  it("rejects invalid input without accessing database", async () => {
    const formData = makeFormData();

    formData.set("amount", "-50000");

    const result = await createTransaction({}, formData);

    expect(result.ok).toBe(false);
    expect(result.errors?.amount).toBeDefined();

    expect(mocks.requireUser).toHaveBeenCalledTimes(1);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/wishlist");
  });

  it("creates a transaction for the session user", async () => {
    const formData = makeFormData();

    const result = await createTransaction({}, formData);

    expect(result.ok).toBe(true);

    expect(mocks.requireUser).toHaveBeenCalledTimes(1);

    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        type: "EXPENSE",
        amount: 50000,
        description: "Ăn trưa",
        category: "FOOD",
        date: new Date("2026-12-12T12:00:00+07:00"),
        userId: "session-user",
      },
    });
  });

  it("ignores userId supplied by the client", async () => {
    const formData = makeFormData();

    formData.set("userId", "another-user");

    await createTransaction({}, formData);

    expect(mocks.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: "session-user",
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

function makeExistingTransactionFormData() {
  const formData = makeFormData();
  formData.set("id", "transaction-1");

  return formData;
}

describe("updateTransaction", () => {
  it("rejects invalid transaction values", async () => {
    const formData = makeExistingTransactionFormData();
    formData.set("amount", "-100");

    const result = await updateTransaction({}, formData);

    expect(result.ok).toBe(false);
    expect(result.errors?.amount).toBeDefined();
    expect(mocks.updateMany).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/wishlist");
  });

  it("updates only a transaction belonging to the session user", async () => {
    const formData = makeExistingTransactionFormData();
    formData.set("amount", "80000");
    formData.set("userId", "another-user");

    const result = await updateTransaction({}, formData);

    expect(result.ok).toBe(true);

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: {
        id: "transaction-1",
        userId: "session-user",
      },
      data: expect.objectContaining({
        amount: 80000,
      }),
    });

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/transactions");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/dashboard");
  });
});

describe("deleteTransaction", () => {
  it("deletes only a transaction belonging to the session user", async () => {
    const formData = makeExistingTransactionFormData();
    formData.set("userId", "another-user");

    const result = await deleteTransaction({}, formData);

    expect(result.ok).toBe(true);

    expect(mocks.deleteMany).toHaveBeenCalledWith({
      where: {
        id: "transaction-1",
        userId: "session-user",
      },
    });

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/transactions");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/dashboard");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/wishlist");
  });
});

describe("update and delete safeguards", () => {
  const cases = [
    {
      name: "update",
      action: updateTransaction,
      operation: mocks.updateMany,
    },
    {
      name: "delete",
      action: deleteTransaction,
      operation: mocks.deleteMany,
    },
  ];

  it.each(cases)(
    "$name rejects a missing transaction ID",
    async ({ action, operation }) => {
      const result = await action({}, makeFormData());

      expect(result.ok).toBe(false);
      expect(operation).not.toHaveBeenCalled();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );

  it.each(cases)(
    "$name rejects transactions that do not match the query",
    async ({ action, operation }) => {
      operation.mockResolvedValue({ count: 0 });

      const result = await action(
        {},
        makeExistingTransactionFormData(),
      );

      expect(result.ok).toBe(false);
      expect(result.message).toBeDefined();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );

  it.each(cases)(
    "$name handles database errors",
    async ({ action, operation }) => {
      operation.mockRejectedValue(
        new Error("Database unavailable"),
      );

      const result = await action(
        {},
        makeExistingTransactionFormData(),
      );

      expect(result.ok).toBe(false);
      expect(result.message).toBeDefined();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );
});

describe("authorization safeguards", () => {
  const actions = [
    { name: "create", action: createTransaction },
    { name: "update", action: updateTransaction },
    { name: "delete", action: deleteTransaction },
  ];

  it.each(actions)(
    "$name rejects unauthenticated requests",
    async ({ action }) => {
      const error = new Error("NEXT_REDIRECT");

      mocks.requireUser.mockRejectedValueOnce(error);

      await expect(
        action({}, makeExistingTransactionFormData())
      ).rejects.toBe(error);

      expect(mocks.requireUser).toHaveBeenCalledTimes(1);
      expect(mocks.create).not.toHaveBeenCalled();
      expect(mocks.updateMany).not.toHaveBeenCalled();
      expect(mocks.deleteMany).not.toHaveBeenCalled();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );

  const ownershipCases = [
    {
      name: "update",
      action: updateTransaction,
      operation: mocks.updateMany,
    },
    {
      name: "delete",
      action: deleteTransaction,
      operation: mocks.deleteMany,
    },
  ];

  it.each(ownershipCases)(
    "$name rejects another user's transaction",
    async ({ action, operation }) => {
      const formData = makeExistingTransactionFormData();

      formData.set("id", "foreign-transaction");
      formData.set("userId", "another-user");

      operation.mockResolvedValue({ count: 0 });

      const result = await action({}, formData);

      expect(result.ok).toBe(false);

      expect(operation).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: "foreign-transaction",
            userId: "session-user",
          },
        }),
      );

      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );
});