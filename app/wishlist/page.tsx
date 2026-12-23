import Link from "next/link";

import { requireUser } from "@/lib/dal";
import { calculateBalance, formatVND } from "@/lib/finance";

import { WishlistForm } from "./wishlist-form";
import { WishlistList } from "./wishlist-list";
import { SavingsMilestoneNotifier, } from "@/app/notifications/savings-milestone-notifier";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await requireUser();

  const { prisma } = await import("@/lib/prisma");

  const [items, income, expense] = await Promise.all([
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

    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "INCOME",
      },
      _sum: {
        amount: true,
      },
    }),

    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "EXPENSE",
      },
      _sum: {
        amount: true,
      },
    }),
  ]);

  const balance = calculateBalance(
    income._sum.amount ?? 0,
    expense._sum.amount ?? 0,
  );

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-5xl space-y-6 p-6 sm:p-8">
      <SavingsMilestoneNotifier key={user.id} />
      <header className="space-y-2">
        <nav aria-label="Điều hướng chính" className="flex flex-wrap gap-x-4 text-sm">
          <Link href="/dashboard" className="underline">
            Về Dashboard
          </Link>

          <Link href="/transactions" className="underline">
            Giao dịch
          </Link>
        </nav>

        <h1 className="text-3xl font-bold">
          Wishlist
        </h1>

        <p>Mục tiêu tiết kiệm của {user.name}</p>
      </header>

      <section className="rounded-xl border border-zinc-400/30 p-5">
        <h2 className="text-sm opacity-70">
          Số dư hiện tại
        </h2>

        <p className="mt-2 text-2xl font-bold tabular-nums">
          {formatVND(balance)}
        </p>
      </section>

      <WishlistForm />

      <WishlistList items={items} balance={balance} />
    </main>
  );
}