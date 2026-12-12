import Link from "next/link";

import { formatVND } from "@/lib/finance";
import { TransactionForm } from "./transaction-form";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  ENTERTAINMENT: "Giải trí",
  SHOPPING: "Mua sắm",
  BILLS: "Hóa đơn",
  SALARY: "Lương",
  INVESTMENT: "Đầu tư",
  OTHER: "Khác",
};

export default async function TransactionsPage() {
  const { prisma } = await import("@/lib/prisma");

  const demo = await prisma.user.findUnique({
    where: {
      email: "demo@phy10615.vn",
    },
    select: {
      id: true,
    },
  });

  if (!demo) {
    return (
      <main className="p-6">
        <h1 className="text-2xl font-bold">
          Giao dịch
        </h1>

        <p>Chưa có người dùng demo.</p>
      </main>
    );
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: demo.id,
    },
    orderBy: [
      { date: "desc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6 sm:p-8">
      <header className="space-y-2">
        <Link
          href="/dashboard"
          className="text-sm underline"
        >
          Về Dashboard
        </Link>

        <h1 className="text-3xl font-bold">
          Quản lý giao dịch
        </h1>

        <p className="text-sm opacity-70">
          Theo dõi thu nhập và chi tiêu
        </p>
      </header>

      <TransactionForm />

      <section className="rounded-xl border border-zinc-400/30 p-5">
        <h2 className="text-xl font-semibold">
          Danh sách giao dịch
        </h2>

        <p className="mt-2 text-sm opacity-70">
          {transactions.length} giao dịch
        </p>

        {transactions.length === 0 ? (
          <p className="mt-4">
            Chưa có giao dịch.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-400/20">
            {transactions.map((transaction) => (
              <li
                key={transaction.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-medium">
                    {transaction.description}
                  </p>

                  <p className="text-sm opacity-70">
                    {CATEGORY_LABELS[transaction.category]}
                    {" · "}
                    {transaction.date.toLocaleDateString(
                      "vi-VN",
                      {
                        timeZone: "Asia/Ho_Chi_Minh",
                      }
                    )}
                  </p>
                </div>

                <span
                  className={
                    transaction.type === "INCOME"
                      ? "font-medium text-green-600"
                      : "font-medium text-red-600"
                  }
                >
                  {transaction.type === "INCOME"
                    ? "+"
                    : "-"}

                  {formatVND(transaction.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}