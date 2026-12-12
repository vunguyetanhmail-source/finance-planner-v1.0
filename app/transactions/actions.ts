"use server"; // Chỉ thị Next.js xác định các hàm được export trong file này là Server Functions. Khi được sử dụng làm action của form, hàm sẽ thực thi phía server.

import * as z from "zod";
import { revalidatePath } from "next/cache";

import {
  readValues,
  transactionSchema,
  transactionIdSchema,
  type FormState,
} from "../../lib/validation";

export async function createTransaction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readValues(formData);

  const parsed = transactionSchema.safeParse(values); // Nếu dữ liệu không hợp lệ, hàm kết thúc ngay và trả lỗi về form. Không có thao tác ghi database.

  if (!parsed.success) {
    return {
      ok: false,
      errors: z.flattenError(parsed.error).fieldErrors,
      values, // chuyển lỗi zod thành cấu trúc lỗi theo từng field
    };
  }

  try {
    const { prisma } = await import("../../lib/prisma");

    const demo = await prisma.user.findUniqueOrThrow({
      where: {
        email: "demo@phy10615.vn",
      },
      select: {
        id: true,
      },
    });

    await prisma.transaction.create({ // tạo bản ghi mới trong bảng transaction
      data: {
        ...parsed.data,
        date: new Date(
          `${parsed.data.date}T12:00:00+07:00`
        ),
        userId: demo.id,
      },
    });
  } catch (error) {
    console.error("Create transaction failed", error);

    return {
      ok: false,
      message: "Không thể thêm giao dịch. Vui lòng thử lại.",
      values,
    };
  }

  revalidatePath("/transactions");
  revalidatePath("/dashboard"); // revalidatePath làm mới dữ liệu hiển thị sau thao tác ghi

  return {
    ok: true,
    message: "Đã thêm giao dịch",
  };
}

export async function updateTransaction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = readValues(formData);

  const id = transactionIdSchema.safeParse(
    formData.get("id")
  );

  if (!id.success) {
    return {
      ok: false,
      message: "ID giao dịch không hợp lệ.",
      values,
    };
  }

  const parsed = transactionSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      errors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  try {
    const { prisma } = await import("../../lib/prisma");

    const demo = await prisma.user.findUniqueOrThrow({
      where: {
        email: "demo@phy10615.vn",
      },
      select: {
        id: true,
      },
    });

    const result = await prisma.transaction.updateMany({
      where: {
        id: id.data,
        userId: demo.id,
      },
      data: {
        ...parsed.data,
        date: new Date(
          `${parsed.data.date}T12:00:00+07:00`
        ),
      },
    });

    if (result.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy giao dịch cần sửa.",
        values,
      };
    }
  } catch (error) {
    console.error("Update transaction failed", error);

    return {
      ok: false,
      message: "Không thể sửa giao dịch. Vui lòng thử lại.",
      values,
    };
  }

  revalidatePath("/transactions");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Đã cập nhật giao dịch",
    values,
  };
}

export async function deleteTransaction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = transactionIdSchema.safeParse(
    formData.get("id")
  );

  if (!id.success) {
    return {
      ok: false,
      message: "ID giao dịch không hợp lệ.",
    };
  }

  try {
    const { prisma } = await import("../../lib/prisma");

    const demo = await prisma.user.findUniqueOrThrow({
      where: {
        email: "demo@phy10615.vn",
      },
      select: {
        id: true,
      },
    });

    const result = await prisma.transaction.deleteMany({
      where: {
        id: id.data,
        userId: demo.id,
      },
    });

    if (result.count === 0) {
      return {
        ok: false,
        message: "Không tìm thấy giao dịch cần xóa.",
      };
    }
  } catch (error) {
    console.error("Delete transaction failed", error);

    return {
      ok: false,
      message: "Không thể xóa giao dịch. Vui lòng thử lại.",
    };
  }

  revalidatePath("/transactions");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Đã xóa giao dịch",
  };
}