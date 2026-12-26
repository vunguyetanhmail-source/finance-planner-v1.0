"use client";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import { Category } from "@/generated/prisma/enums";

import type { Filters } from "@/lib/validation";

import { CATEGORY_LABELS } from "./transaction-form";

export function TransactionFilters(filters: Filters) {
  const router = useRouter();
  const params = useSearchParams();

  function pick(key: keyof Filters, value: string) {
    const next = new URLSearchParams(
      params.toString(),
    );

    if (value === "ALL") {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    const query = next.toString();

    router.replace(
      query
        ? `/transactions?${query}`
        : "/transactions",
    );
  }

  const inputClass =
    "w-full rounded-lg border border-input bg-background p-2 text-foreground";

  return (
    <section className="space-y-4 rounded-2xl bg-card p-5 text-card-foreground">
      <h2 className="text-xl font-semibold">
        Bộ lọc giao dịch
      </h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="grid gap-1">
          <label htmlFor="filter-range">
            Thời gian
          </label>

          <select
            id="filter-range"
            value={filters.range}
            onChange={(event) =>
              pick("range", event.target.value)
            }
            className={inputClass}
          >
            <option value="this-month">
              Tháng này
            </option>

            <option value="last-month">
              Tháng trước
            </option>

            <option value="all">
              Tất cả
            </option>
          </select>
        </div>

        <div className="grid gap-1">
          <label htmlFor="filter-type">
            Loại giao dịch
          </label>

          <select
            id="filter-type"
            value={filters.type ?? "ALL"}
            onChange={(event) =>
              pick("type", event.target.value)
            }
            className={inputClass}
          >
            <option value="ALL">
              Thu và chi
            </option>

            <option value="INCOME">
              Thu nhập
            </option>

            <option value="EXPENSE">
              Chi tiêu
            </option>
          </select>
        </div>

        <div className="grid gap-1">
          <label htmlFor="filter-category">
            Danh mục
          </label>

          <select
            id="filter-category"
            value={filters.category ?? "ALL"}
            onChange={(event) =>
              pick("category", event.target.value)
            }
            className={inputClass}
          >
            <option value="ALL">
              Tất cả danh mục
            </option>

            {Object.values(Category).map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {CATEGORY_LABELS[category]}
                </option>
              ),
            )}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          router.replace("/transactions")
        }
        className="rounded-lg border border-input px-4 py-2 text-sm"
      >
        Đặt lại bộ lọc
      </button>
    </section>
  );
}