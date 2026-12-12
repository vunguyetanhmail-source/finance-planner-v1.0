import type { Filters } from "./validation";
const vnd = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export function formatVND(amount: number): string {
  return vnd.format(amount);
}

export function calculateBalance(
  income: number,
  expense: number
): number {
  return income - expense;
}
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export function getDateRange( // xác định date theo time VN
  range: Filters["range"],
  now = new Date(),
) {
  if (range === "all") {
    return undefined;
  }

  const vietnamNow = new Date(
    now.getTime() + VN_OFFSET_MS,
  );

  const year = vietnamNow.getUTCFullYear();

  const month =
    vietnamNow.getUTCMonth() -
    (range === "last-month" ? 1 : 0);

  return {
    gte: new Date(
      Date.UTC(year, month, 1) - VN_OFFSET_MS,
    ),

    lt: new Date(
      Date.UTC(year, month + 1, 1) - VN_OFFSET_MS,
    ),
  };
}