import Link from "next/link";

import { TransactionForm } from "./transaction-form";
import { TransactionList } from "./transaction-list";

export const dynamic = "force-dynamic";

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
        <h1 className="text-2xl font-bold">Giao dịch</h1>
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
        <Link href="/dashboard" className="text-sm underline">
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

      <TransactionList
        transactions={transactions.map((transaction) => ({
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          category: transaction.category,
          date: transaction.date.toISOString().slice(0, 10),
        }))}
      />
    </main>
  );
}