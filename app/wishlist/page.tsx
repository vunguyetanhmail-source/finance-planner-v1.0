import { requireUser } from "@/lib/dal";
import { calculateBalance, formatVND } from "@/lib/finance";

import { WishlistForm } from "./wishlist-form";
import { WishlistList } from "./wishlist-list";
import { SavingsMilestoneNotifier, } from "@/app/notifications/savings-milestone-notifier";
import { AppShell } from "@/components/app-shell";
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
    <AppShell>
    <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-6xl space-y-6 p-6 sm:p-8">
      <SavingsMilestoneNotifier key={user.id} />
      <header className="space-y-2">

        <h1 className="text-3xl font-bold">
          Wishlist
        </h1>

        <p>Mục tiêu tiết kiệm của {user.name}</p>
      </header>

      <section className="rounded-2xl bg-primary p-6 text-primary-foreground">
        <h2 className="text-sm">
          Số dư hiện tại
        </h2>

        <p className="mt-2 text-4xl font-bold">
          {formatVND(balance)}
        </p>
      </section>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[360px_1fr]">
      <WishlistForm />

      <WishlistList items={items} balance={balance} />
      </div>
    </main>
    </AppShell>
  );
}