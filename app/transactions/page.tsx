import Link from "next/link";
import { getDateRange } from "@/lib/finance";
import { transactionFilterSchema } from "@/lib/validation";
import { TransactionForm } from "./transaction-form";
import { TransactionList } from "./transaction-list";
import { TransactionFilters } from "./transaction-filters";
import { requireUser } from "@/lib/dal";
import { SavingsMilestoneNotifier, } from "@/app/notifications/savings-milestone-notifier";

export const dynamic = "force-dynamic";

export default async function TransactionsPage({
  searchParams,
}: PageProps<"/transactions">) {
  const user = await requireUser();

  const filter = transactionFilterSchema
    .catch({ range: "this-month" })
    .parse(await searchParams);

  const { prisma } = await import("@/lib/prisma");

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: user.id,
      date: getDateRange(filter.range),
      type: filter.type,
      category: filter.category,
    },
    orderBy: [
      { date: "desc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6 sm:p-8">
      <SavingsMilestoneNotifier key={user.id} />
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

        <p className="text-sm">
          Xin chào, {user.name}
        </p>

        <Link href="/login" className="text-sm underline">
          Quản lý tài khoản
        </Link>

        <Link href="/wishlist" className="text-sm underline">
          Wishlist
        </Link>
      </header>

      <TransactionForm />

      <TransactionFilters {...filter} />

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