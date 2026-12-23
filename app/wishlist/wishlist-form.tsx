// form thêm, sửa wishlist
"use client";

import { toast } from "sonner";
import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
import type { WishlistFormState } from "@/lib/wishlist-validation";

import {
  createWishlistItem,
  updateWishlistItem,
} from "./actions";

import {
  PRIORITY_LABELS,
  type WishlistRow,
} from "./wishlist-item";

import {
  notifySavingsMilestones,
} from "@/app/notifications/savings-milestone-notifier";

type Props = {
  item?: WishlistRow;
  onSaved?: () => void;
};

export function WishlistForm({ item, onSaved }: Props) {
  const editing = Boolean(item);
  const prefix = useId();

  const [values, setValues] = useState<{
    name: string;
    cost: string;
    priority: string;
  }>({
    name: item?.name ?? "",
    cost: item ? String(item.cost) : "",
    priority: item?.priority ?? "MEDIUM",
  });

  const [state, formAction, pending] =
    useActionState<WishlistFormState, FormData>(
      async (prev, formData) => {
        const action = editing
          ? updateWishlistItem
          : createWishlistItem;

        const result = await action(prev, formData);

        if (result.ok) {
          toast.success(result.message ?? "Thành công");
          void notifySavingsMilestones(); // thêm và sửa wishlist

          if (editing) {
            onSaved?.();
          } else {
            setValues({
              name: "",
              cost: "",
              priority: "MEDIUM",
            });
          }
        } else if (result.message) {
          toast.error(result.message);
        } else if (result.errors) {
          toast.error("Vui lòng kiểm tra dữ liệu đã nhập.");
        }

        return result;
      },
      {},
    );

  const errors = state.errors ?? {};

  // Truyền thẳng action={formAction} thì React tự reset form sau khi action chạy xong,
  // khiến <select> về giá trị mặc định dù state không đổi. Tự gửi form để tránh reset.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  const inputClass =
    "w-full rounded-lg border border-input bg-background p-2 text-foreground";

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${prefix}-heading`}
      className="grid gap-4 rounded-xl border border-zinc-400/30 p-5"
    >
      <h2 id={`${prefix}-heading`} className="text-xl font-semibold">
        {editing ? "Sửa món đồ" : "Thêm món đồ mong muốn"}
      </h2>
      <p className="text-sm">Các trường đều bắt buộc.</p>

      {item && (
        <input type="hidden" name="id" value={item.id} />
      )}

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-name`}>
          Tên món đồ
        </label>

        <input
          id={`${prefix}-name`}
          name="name"
          aria-required="true"
          value={values.name}
            onChange={(event) =>
            setValues((prev) => ({
                ...prev,
                name: event.target.value,
            }))
            }
            disabled={pending}
          placeholder="Laptop"
          className={inputClass}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? `${prefix}-name-error` : undefined
          }
        />

        {errors.name && (
          <p
            id={`${prefix}-name-error`}
            role="alert"
            className="text-sm text-status-error"
          >
            {errors.name[0]}
          </p>
        )}
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-cost`}>
          Giá tiền (VND)
        </label>

        <input
          id={`${prefix}-cost`}
          name="cost"
          aria-required="true"
          inputMode="numeric"
          value={values.cost}
            onChange={(event) =>
            setValues((prev) => ({
                ...prev,
                cost: event.target.value,
            }))
            }
            disabled={pending}
          placeholder="20000000"
          className={inputClass}
          aria-invalid={Boolean(errors.cost)}
          aria-describedby={
            errors.cost ? `${prefix}-cost-error` : undefined
          }
        />

        {errors.cost && (
          <p
            id={`${prefix}-cost-error`}
            role="alert"
            className="text-sm text-status-error"
          >
            {errors.cost[0]}
          </p>
        )}
      </div>

      <div className="grid gap-1">
        <label htmlFor={`${prefix}-priority`}>
          Mức độ ưu tiên
        </label>

        <select
          id={`${prefix}-priority`}
          name="priority"
          aria-required="true"
          value={values.priority}
            onChange={(event) =>
            setValues((prev) => ({
                ...prev,
                priority: event.target.value,
            }))
            }
            disabled={pending}
          className={inputClass}
          aria-invalid={Boolean(errors.priority)}
          aria-describedby={
            errors.priority
              ? `${prefix}-priority-error`
              : undefined
          }
        >
          {Object.entries(PRIORITY_LABELS).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>

        {errors.priority && (
          <p
            id={`${prefix}-priority-error`}
            role="alert"
            className="text-sm text-status-error"
          >
            {errors.priority[0]}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-700 p-3 font-medium text-white disabled:opacity-50"
      >
        {pending
          ? "Đang xử lý..."
          : editing
            ? "Lưu thay đổi"
            : "Thêm món đồ"}
      </button>

      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={state.ok ? "text-status-success" : "text-status-error"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}