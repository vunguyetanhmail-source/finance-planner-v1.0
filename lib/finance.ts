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

const MONTHLY_REPORT_MONTHS = 6;

type MonthlyTransaction = {
  type: TransactionType;
  amount: number;
  date: Date;
};

export type MonthlyReportRow = {
  month: string;
  label: string;
  income: number;
  expense: number;
  balance: number;
};

// Khoảng nửa mở [gte, lt), tính theo tháng lịch Việt Nam.
export function getMonthlyReportRange(now = new Date()) {
  const local = new Date(now.getTime() + VN_OFFSET_MS);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth();

  return {
    gte: new Date(
      Date.UTC(year, month - MONTHLY_REPORT_MONTHS + 1, 1) -
        VN_OFFSET_MS,
    ),
    lt: new Date(Date.UTC(year, month + 1, 1) - VN_OFFSET_MS),
  };
}

function getMonthKey(date: Date): string {
  const local = new Date(date.getTime() + VN_OFFSET_MS);
  const year = local.getUTCFullYear();
  const month = String(local.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

// Tạo đủ sáu tháng theo thứ tự thời gian, kể cả tháng không giao dịch.
export function createMonthlyReport(
  transactions: readonly MonthlyTransaction[],
  now = new Date(),
): MonthlyReportRow[] {
  const local = new Date(now.getTime() + VN_OFFSET_MS);
  const rows = new Map<string, MonthlyReportRow>();

  for (let offset = MONTHLY_REPORT_MONTHS - 1; offset >= 0; offset--) {
    const monthStart = new Date(
      Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - offset, 1) -
        VN_OFFSET_MS,
    );
    const month = getMonthKey(monthStart);
    const [year, number] = month.split("-");

    rows.set(month, {
      month,
      label: `${number}/${year}`,
      income: 0,
      expense: 0,
      balance: 0,
    });
  }

  for (const transaction of transactions) {
    const row = rows.get(getMonthKey(transaction.date));
    if (!row) continue;

    if (transaction.type === "INCOME") {
      row.income += transaction.amount;
    } else if (transaction.type === "EXPENSE") {
      row.expense += transaction.amount;
    }
  }

  return Array.from(rows.values(), (row) => ({
    ...row,
    balance: calculateBalance(row.income, row.expense),
  }));
}

// Tỉ lệ không xác định nếu kỳ trước không có chi tiêu.
export function getSpendingTrend(
  currentExpense: number,
  previousExpense: number,
) {
  const difference = currentExpense - previousExpense;

  return {
    difference,
    changeRatio: previousExpense > 0 ? difference / previousExpense : null,
  };
}

// Bỏ các tháng trống ở đầu để biểu đồ không bị hụt, luôn giữ ít nhất 2 tháng.
export function trimLeadingEmptyMonths(
  rows: readonly MonthlyReportRow[],
): MonthlyReportRow[] {
  const first = rows.findIndex(
    (row) => row.income > 0 || row.expense > 0,
  );

  if (first === -1) return [...rows];

  return rows.slice(Math.max(0, Math.min(first, rows.length - 2)));
}