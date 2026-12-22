"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { deleteWishlistItem } from "./actions";
import { WishlistForm } from "./wishlist-form";
import { WishlistItem, type WishlistRow } from "./wishlist-item";

export function WishlistList({
  items,
  balance,
}: {
  items: WishlistRow[];
  balance: number;
}) {
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [state, deleteAction, pending] =
    useActionState(deleteWishlistItem, {});

  useEffect(() => {
    if (!state.message) return;

    if (state.ok) {
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">
        Danh sách mong muốn
      </h2>

      {state.message && (
        <p role={state.ok ? "status" : "alert"}>
          {state.message}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-xl border p-5 opacity-70">
          Chưa có món đồ mong muốn.
        </p>
      ) : (
        <ul className="grid gap-4">
          {items.map((item) => (
            <li
              key={item.id}
              className="space-y-4 rounded-xl border border-zinc-400/30 p-5"
            >
              <WishlistItem item={item} balance={balance} />

              <div className="flex gap-2">
                <button
                  type="button"
                  aria-expanded={editingId === item.id}
                  onClick={() =>
                    setEditingId(
                      editingId === item.id ? null : item.id,
                    )
                  }
                  className="rounded-lg border px-3 py-1"
                >
                  {editingId === item.id ? "Đóng" : "Sửa"}
                </button>

                <form
                  action={deleteAction}
                  onSubmit={(event) => {
                    if (!window.confirm(`Xóa "${item.name}"?`)) {
                      event.preventDefault();
                    }
                  }}
                >
                  <input
                    type="hidden"
                    name="id"
                    value={item.id}
                  />

                  <button
                    type="submit"
                    disabled={pending}
                    aria-label={`Xóa ${item.name}`}
                    className="rounded-lg border border-red-600 dark:border-red-400 px-3 py-1 text-red-600 dark:text-red-400 disabled:opacity-50"
                  >
                    Xóa
                  </button>
                </form>
              </div>

              {editingId === item.id && (
                <WishlistForm
                    key={item.id}
                    item={item}
                    onSaved={() =>
                    setEditingId((current) =>
                        current === item.id ? null : current,
                    )
                    }
                />
                )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}