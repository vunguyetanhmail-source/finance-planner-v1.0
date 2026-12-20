"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "../../lib/dal";

import {
  readWishlistValues,
  wishlistSchema,
  wishlistIdSchema,
  type WishlistFormState,
} from "../../lib/wishlist-validation";

// thêm món đồ
export async function createWishlistItem(
  _prev: WishlistFormState,
  formData: FormData,
): Promise<WishlistFormState> {
  const user = await requireUser();
  const values = readWishlistValues(formData);

  const parsed = wishlistSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      errors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  try {
    const { prisma } = await import("../../lib/prisma");

    await prisma.wishlistItem.create({
      data: {
        ...parsed.data,
        userId: user.id, // món đồ luôn thuộc về ng đang login
      },
    });
  } catch (error) {
    console.error("Create wishlist item failed", error);

    return {
      ok: false,
      message: "Không thể thêm món đồ. Vui lòng thử lại.",
      values,
    };
  }

  revalidatePath("/wishlist");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Đã thêm món đồ",
  };
}

// sửa món đồ
export async function updateWishlistItem(
  _prev: WishlistFormState,
  formData: FormData,
): Promise<WishlistFormState> {
  const user = await requireUser();
  const values = readWishlistValues(formData);

  const id = wishlistIdSchema.safeParse(formData.get("id"));

  if (!id.success) {
    return {
      ok: false,
      message: "ID món đồ không hợp lệ.",
      values,
    };
  }

  const parsed = wishlistSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      errors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  try {
    const { prisma } = await import("../../lib/prisma");

    const result = await prisma.wishlistItem.updateMany({
      where: {
        id: id.data,
        userId: user.id,
      },
      data: parsed.data,
    });

    if (result.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy món đồ cần sửa.",
        values,
      };
    }
  } catch (error) {
    console.error("Update wishlist item failed", error);

    return {
      ok: false,
      message: "Không thể sửa món đồ. Vui lòng thử lại.",
      values,
    };
  }

  revalidatePath("/wishlist");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Đã cập nhật món đồ",
    values,
  };
}

// xóa món đồ
export async function deleteWishlistItem(
  _prev: WishlistFormState,
  formData: FormData,
): Promise<WishlistFormState> {
  const user = await requireUser();

  const id = wishlistIdSchema.safeParse(formData.get("id"));

  if (!id.success) {
    return {
      ok: false,
      message: "ID món đồ không hợp lệ.",
    };
  }

  try {
    const { prisma } = await import("../../lib/prisma");

    const result = await prisma.wishlistItem.deleteMany({
      where: {
        id: id.data,
        userId: user.id,
      },
    });

    if (result.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy món đồ cần xóa.",
      };
    }
  } catch (error) {
    console.error("Delete wishlist item failed", error);

    return {
      ok: false,
      message: "Không thể xóa món đồ. Vui lòng thử lại.",
    };
  }

  revalidatePath("/wishlist");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Đã xóa món đồ",
  };
}