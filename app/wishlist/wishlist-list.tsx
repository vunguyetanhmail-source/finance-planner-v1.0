"use client";

import { useActionState, useEffect, useRef, useState } from "react";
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

  const editTrigger = useRef<{ id: string; button: HTMLButtonElement } | null>(null);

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
        <p
          role={state.ok ? "status" : "alert"}
          className={state.ok ? "text-status-success" : "text-status-error"}
        >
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
              className="space-y-4 rounded-2xl bg-card p-5 text-card-foreground"
            >
              <WishlistItem item={item} balance={balance} />

              <div className="flex gap-2">
                <button
                  type="button"
                  aria-expanded={editingId === item.id}
                  aria-label={editingId === item.id
                    ? `Đóng form sửa ${item.name}`
                    : `Sửa ${item.name}`}
                  onClick={(event) => {
                    const opening = editingId !== item.id;
                    editTrigger.current = opening
                      ? { id: item.id, button: event.currentTarget }
                      : null;
                    setEditingId(opening ? item.id : null);
                  }}
                  className="rounded-lg border border-input px-3 py-1"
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
                    className="rounded-lg border border-status-error px-3 py-1 text-status-error disabled:opacity-50"
                  >
                    Xóa
                  </button>
                </form>
              </div>

              {editingId === item.id && (
                <WishlistForm
                    key={item.id}
                    item={item}
                    onSaved={() => {
                      if (editTrigger.current?.id === item.id) {
                        editTrigger.current.button.focus();
                        editTrigger.current = null;
                      }
                      setEditingId((current) =>
                        current === item.id ? null : current,
                      );
                    }}
                />
                )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}