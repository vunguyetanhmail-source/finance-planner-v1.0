import type { Filters } from "./validation";
const vnd = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

import type {
  Category,
  TransactionType,
} from "../generated/prisma/enums";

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

type SpendingTransaction = {
  type: TransactionType;
  category: Category;
  amount: number;
};

export function spendingByCategory(
  transactions: readonly SpendingTransaction[],
) {
  const totals = new Map<Category, number>();

  for (const transaction of transactions) {
    if (transaction.type !== "EXPENSE") {
      continue;
    }

    const current =
      totals.get(transaction.category) ?? 0;

    totals.set(
      transaction.category,
      current + transaction.amount,
    );
  }

  return Array.from(
    totals,
    ([category, amount]) => ({
      category,
      amount,
    }),
  ).sort((a, b) => b.amount - a.amount);
}

export function wishlistProgress(
  balance: number,
  cost: number,
): number {
  if (cost <= 0) return 0;

  const percent = Math.floor((balance / cost) * 100);

  return Math.min(100, Math.max(0, percent));
}

type CategorySpending = {
  category: Category;
  amount: number;
};

export function createExpenseBreakdown(
  expenses: readonly CategorySpending[],
) {
  const total = expenses.reduce(
    (sum, item) => sum + item.amount,
    0,
  );

  const rows = expenses.map((item) => ({
    ...item,
    share: total > 0 ? item.amount / total : 0,
  }));

  return { total, rows };
}

const SAVINGS_MILESTONES = [50, 75, 100] as const;

export function getNewSavingsMilestones(
  balance: number,
  cost: number,
  lastNotifiedMilestone: number,
) {
  const progress = wishlistProgress(balance, cost);

  return SAVINGS_MILESTONES.filter(
    (milestone) =>
      progress >= milestone &&
      milestone > lastNotifiedMilestone,
  );
}