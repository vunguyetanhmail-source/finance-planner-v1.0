import * as z from "zod";
import {
  Category,
  TransactionType,
} from "../generated/prisma/enums"; // Tái sử dụng enum đã đc đn trong schema.prisma

// khai báo schema
export const transactionSchema = z.object({
  type: z.enum(TransactionType, {
    error: "Chọn loại giao dịch",
  }),

  amount: z.coerce.number({
    error: "Số tiền không hợp lệ",
  }) /* chuyển đổi input thành số và kiểm tra kiểu */
    .int({ error: "Phải là số nguyên" })
    .positive({ error: "Phải lớn hơn 0" })
    .max(2_147_483_647, {
      error: "Số tiền vượt giới hạn cho phép",
    }),

  description: z.string()
    .trim()
    .min(1, { error: "Nhập mô tả" })
    .max(120, { error: "Tối đa 120 ký tự" }),

  category: z.enum(Category, {
    error: "Chọn danh mục",
  }),

  date: z.iso.date({
    error: "Ngày không hợp lệ",
  }),
}); // các quy tắc mô tả một object giao dịch hợp lệ. Khi gọi safeParse(), Zod sẽ đối chiếu dữ liệu đầu vào với các quy tắc này

type Field = keyof z.infer<typeof transactionSchema>;

type Values = Partial<Record<Field, string>>;

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<Field, string[]>>;
  values?: Values;
}; // cấu trúc dữ liệu mà Server Action sẽ trả về cho giao diện

export function readValues(data: FormData): Values { // lấy tên các trường đc đn trong schema
  const fields = Object.keys(transactionSchema.shape);

  return Object.fromEntries(
    fields.map((field) => [
      field,
      String(data.get(field) ?? ""),
    ]),
  );
}

export const transactionIdSchema = z
  .string()
  .trim()
  .min(1, {
    error: "ID giao dịch không hợp lệ",
  });

  export const RANGES = [
  "this-month",
  "last-month",
  "all",
] as const;

export const transactionFilterSchema = z.object({
  range: z.enum(RANGES).default("this-month"),

  type: z.enum(TransactionType).optional(),

  category: z.enum(Category).optional(),
});

export type Filters = z.infer<
  typeof transactionFilterSchema
>;