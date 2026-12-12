"use server"; // Chỉ thị Next.js xác định các hàm được export trong file này là Server Functions. Khi được sử dụng làm action của form, hàm sẽ thực thi phía server.

import * as z from "zod";
import { revalidatePath } from "next/cache";

import {
  readValues,
  transactionSchema,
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