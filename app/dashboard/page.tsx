import {
  calculateBalance,
  formatVND,
  spendingByCategory,
  getDateRange,
  getMonthlyReportRange,
  createMonthlyReport,
} from "@/lib/finance";
import { requireUser } from "@/lib/dal";
import Link from "next/link";
import { WishlistItem } from "../wishlist/wishlist-item";
import { ExpenseChart } from "./expense-chart";
import { MonthlyComparisonChart } from "./monthly-comparison-chart";
import { SavingsMilestoneNotifier, } from "@/app/notifications/savings-milestone-notifier";

export const dynamic = "force-dynamic"; // Yêu cầu Next.js render route tại thời điểm có request, thay vì tạo sẵn một phiên bản dashboard tĩnh trong quá trình build.
export default async function DashboardPage() {
  const user = await requireUser();
  const { prisma } = await import("@/lib/prisma");

  const now = new Date();
  const [income, expense, expenseTransactions, wishlistItems, monthlyTransactions] =
  await Promise.all([
    prisma.transaction.aggregate({
      where: {        userId: user.id,
        type: "INCOME",
      },
      _sum: { amount: true },
    }),

    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "EXPENSE",
      },
      _sum: { amount: true },
    }),

    prisma.transaction.findMany({
      where: {
        userId: user.id,
        type: "EXPENSE",
        date: getDateRange("this-month", now),
      },
      select: {
        type: true,        category: true,
        amount: true,
      },
    }),

    prisma.wishlistItem.findMany({
      where: {
        userId: user.id,
      },
      orderBy: [
        { priority: "desc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        name: true,
        cost: true,
        priority: true,
      },
    }),
    prisma.transaction.findMany({
      where: {
        userId: user.id,
        date: getMonthlyReportRange(now),
      },
      select: {
        type: true,
        amount: true,
        date: true,
      },
    }),
  ]);

  const monthlyReport = createMonthlyReport(monthlyTransactions, now);

const expensesByCategory =
  spendingByCategory(expenseTransactions);
  const totalIncome = income._sum.amount ?? 0; // Toán tử ?? sử dụng giá trị mặc định khi biểu thức bên trái là null hoặc undefined. Khi tài khoản chưa có giao dịch, dashboard cần hiển thị 0 ₫, không phải null.
  const totalExpense = expense._sum.amount ?? 0;
  const balance = calculateBalance(
    totalIncome,
    totalExpense
  );

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-5xl space-y-8 p-6 sm:p-8">
      <SavingsMilestoneNotifier key={user.id} />
      <header>
        <nav aria-label="Điều hướng chính" className="mt-4 flex flex-wrap gap-x-4">
          <Link href="/transactions" className="underline">
            Giao dịch
          </Link>

          <Link href="/login" className="underline">
            Tài khoản
          </Link>

          <Link href="/wishlist" className="underline">
            Wishlist
          </Link>
        </nav>
        <p className="text-sm opacity-70">
          Finance Planner
        </p>
        <h1 className="mt-1 text-3xl font-bold">
          Tổng quan tài chính
        </h1>
        <p className="mt-2 text-sm opacity-70">
          Xin chào, {user.name} · Tất cả thời gian
        </p>
      </header>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-primary p-6 text-primary-foreground sm:col-span-2">
          <dt className="text-sm">
            Số dư hiện tại
          </dt>
          <dd className="mt-2 text-4xl font-bold sm:text-5xl">
            {formatVND(balance)}
          </dd>
        </div>

        <div className="rounded-xl border border-zinc-400/30 p-5">
          <dt className="text-sm opacity-70">
            Tổng thu
          </dt>
          <dd className="mt-2 text-xl font-semibold tabular-nums">
            {formatVND(totalIncome)}
          </dd>
        </div>

        <div className="rounded-xl border border-zinc-400/30 p-5">
          <dt className="text-sm opacity-70">
            Tổng chi
          </dt>
          <dd className="mt-2 text-xl font-semibold tabular-nums">
            {formatVND(totalExpense)}
          </dd>
        </div>
      </dl>

      <ExpenseChart expenses={expensesByCategory} />

      <MonthlyComparisonChart rows={monthlyReport} />

      <section className="rounded-xl border border-zinc-400/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">            Mục tiêu tiết kiệm
          </h2>

          <Link href="/wishlist" className="text-sm underline">
            Quản lý Wishlist
          </Link>
        </div>

        {wishlistItems.length === 0 ? (
          <p className="mt-4 text-sm opacity-70">
            Chưa có mục tiêu tiết kiệm.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-400/20">
            {wishlistItems.map((item) => (
              <li key={item.id} className="py-4">
                <WishlistItem
                  item={item}
                  balance={balance}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="text-sm opacity-70">
        Finance Planner · Tổng quan tài chính cá nhân
      </footer>
    </main>
  );
}