import Link from "next/link";
import { getDateRange } from "@/lib/finance";
import { transactionFilterSchema } from "@/lib/validation";
import { TransactionForm } from "./transaction-form";
import { TransactionList } from "./transaction-list";
import { TransactionFilters } from "./transaction-filters";

export const dynamic = "force-dynamic";

export default async function TransactionsPage({
  searchParams,
}: PageProps<"/transactions">) {
  const filter = transactionFilterSchema
  .catch({ range: "this-month" }) // xử lý trường hợp người dùng nhập URL có tham số không hợp lệ
  .parse(await searchParams);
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

  const transactions =
  await prisma.transaction.findMany({
    where: {
      userId: demo.id, // đk giới hạn dữ liệu theo người dùng khi bổ sung bộ lọc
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