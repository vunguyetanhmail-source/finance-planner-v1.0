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
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("../lib/prisma", () => ({
  prisma: {
    wishlistItem: {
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

import {
  createWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
} from "../app/wishlist/actions";

function makeFormData() {
  const data = new FormData();

  data.set("id", "wishlist-1");
  data.set("name", "Laptop");
  data.set("cost", "20000000");
  data.set("priority", "HIGH");

  return data;
}

beforeEach(() => {
  vi.resetAllMocks();

  mocks.requireUser.mockResolvedValue({
    id: "session-user",
  });

  mocks.create.mockResolvedValue({
    id: "wishlist-1",
  });

  mocks.updateMany.mockResolvedValue({ count: 1 });
  mocks.deleteMany.mockResolvedValue({ count: 1 });
});

describe("createWishlistItem", () => {
  it("creates an item for the session user", async () => {
    const data = makeFormData();

    data.set("userId", "another-user");

    const result = await createWishlistItem({}, data);

    expect(result.ok).toBe(true);

    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        name: "Laptop",
        cost: 20_000_000,
        priority: "HIGH",
        userId: "session-user",
      },
    });

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/wishlist");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/dashboard");
  });

  it("rejects invalid input without writing", async () => {
    const data = makeFormData();

    data.set("cost", "-100");

    const result = await createWishlistItem({}, data);

    expect(result.ok).toBe(false);
    expect(result.errors?.cost).toBeDefined();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});

describe("updateWishlistItem", () => {
  it("updates only an owned item", async () => {
    const data = makeFormData();

    data.set("cost", "18000000");
    data.set("userId", "another-user");

    const result = await updateWishlistItem({}, data);

    expect(result.ok).toBe(true);

    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: {
        id: "wishlist-1",
        userId: "session-user",
      },
      data: {
        name: "Laptop",
        cost: 18_000_000,
        priority: "HIGH",
      },
    });

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/wishlist");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/dashboard");
  });

  it("rejects invalid updated values", async () => {
    const data = makeFormData();

    data.set("cost", "0");

    const result = await updateWishlistItem({}, data);

    expect(result.ok).toBe(false);
    expect(result.errors?.cost).toBeDefined();
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });
});

describe("deleteWishlistItem", () => {
  it("deletes only an owned item", async () => {
    const data = makeFormData();

    data.set("userId", "another-user");

    const result = await deleteWishlistItem({}, data);

    expect(result.ok).toBe(true);

    expect(mocks.deleteMany).toHaveBeenCalledWith({
      where: {
        id: "wishlist-1",
        userId: "session-user",
      },
    });

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/wishlist");

    expect(mocks.revalidatePath)
      .toHaveBeenCalledWith("/dashboard");
  });
});

describe("ownership safeguards", () => {
  const cases = [
    {
      name: "update",
      action: updateWishlistItem,
      operation: mocks.updateMany,
    },
    {
      name: "delete",
      action: deleteWishlistItem,
      operation: mocks.deleteMany,
    },
  ];

  it.each(cases)(
    "$name rejects a missing ID",
    async ({ action, operation }) => {
      const data = makeFormData();

      data.delete("id");

      const result = await action({}, data);

      expect(result.ok).toBe(false);
      expect(operation).not.toHaveBeenCalled();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );

  it.each(cases)(
    "$name rejects another user's item",
    async ({ action, operation }) => {
      const data = makeFormData();

      data.set("id", "foreign-item");
      data.set("userId", "another-user");

      operation.mockResolvedValue({ count: 0 });

      const result = await action({}, data);

      expect(result.ok).toBe(false);

      expect(operation).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: "foreign-item",
            userId: "session-user",
          },
        }),
      );

      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );
});

describe("authentication safeguards", () => {
  const cases = [
    { name: "create", action: createWishlistItem },
    { name: "update", action: updateWishlistItem },
    { name: "delete", action: deleteWishlistItem },
  ];

  it.each(cases)(
    "$name rejects unauthenticated requests",
    async ({ action }) => {
      const error = new Error("NEXT_REDIRECT");

      mocks.requireUser.mockRejectedValueOnce(error);

      await expect(action({}, makeFormData()))
        .rejects.toBe(error);

      expect(mocks.create).not.toHaveBeenCalled();
      expect(mocks.updateMany).not.toHaveBeenCalled();
      expect(mocks.deleteMany).not.toHaveBeenCalled();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );
});

describe("database error handling", () => {
  const cases = [
    {
      name: "create",
      action: createWishlistItem,
      operation: mocks.create,
    },
    {
      name: "update",
      action: updateWishlistItem,
      operation: mocks.updateMany,
    },
    {
      name: "delete",
      action: deleteWishlistItem,
      operation: mocks.deleteMany,
    },
  ];

  it.each(cases)(
    "$name handles database failures",
    async ({ action, operation }) => {
      operation.mockRejectedValue(
        new Error("Database unavailable"),
      );

      const result = await action({}, makeFormData());

      expect(result.ok).toBe(false);
      expect(result.message).toBeDefined();
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    },
  );
});