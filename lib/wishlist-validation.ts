import * as z from "zod";
import { Priority } from "../generated/prisma/enums";

export const wishlistSchema = z.object({
  name: z.string()
    .trim()
    .min(1, { error: "Nhập tên món đồ" })
    .max(120, { error: "Tối đa 120 ký tự" }),

  cost: z.coerce.number({
    error: "Giá tiền không hợp lệ",
  })
    .int({ error: "Phải là số nguyên" })
    .positive({ error: "Phải lớn hơn 0" })
    .max(2_147_483_647, {
      error: "Giá tiền vượt giới hạn cho phép",
    }),

  priority: z.enum(Priority, {
    error: "Chọn mức độ ưu tiên",
  }),
});

export const wishlistIdSchema = z.string()
  .trim()
  .min(1, {
    error: "ID món đồ không hợp lệ",
  });

type WishlistField = keyof z.infer<typeof wishlistSchema>;

type WishlistValues = Partial<Record<WishlistField, string>>;

export type WishlistFormState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<WishlistField, string[]>>;
  values?: WishlistValues;
};

export function readWishlistValues(
  data: FormData,
): WishlistValues {
  const fields = Object.keys(wishlistSchema.shape);

  return Object.fromEntries(
    fields.map((field) => {
      const value = data.get(field);

      return [
        field,
        typeof value === "string" ? value : "",
      ];
    }),
  );
}