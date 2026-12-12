import { calculateBalance, formatVND, spendingByCategory } from "@/lib/finance";


export const dynamic = "force-dynamic"; // Yêu cầu Next.js render route tại thời điểm có request, thay vì tạo sẵn một phiên bản dashboard tĩnh trong quá trình build.

const DEMO_EMAIL = "demo@phy10615.vn";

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

export default async function DashboardPage() {
  const { prisma } = await import("@/lib/prisma"); // sử dụng dynamic import bên trong hàm DashboardPage
  // vì lib/prisma.ts hiện tại có kiểm tra DATABASE_URL ngay khi module được khởi tạo

  const user = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
    select: {
      id: true,
      name: true,
    },
  });

  if (!user) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="text-2xl font-bold">
          Tổng quan tài chính
        </h1>
        <p className="mt-4">
          Chưa có người dùng demo. Hãy chạy seed dữ liệu.
        </p>
      </main>
    );
  }

  const [income, expense, expenseTransactions] =
  await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId: user.id,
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
      },
      select: {
        type: true,
        category: true,
        amount: true,
      },
    }),
  ]);

const expensesByCategory =
  spendingByCategory(expenseTransactions);

  const totalIncome = income._sum.amount ?? 0; // Toán tử ?? sử dụng giá trị mặc định khi biểu thức bên trái là null hoặc undefined. Khi tài khoản chưa có giao dịch, dashboard cần hiển thị 0 ₫, không phải null.
  const totalExpense = expense._sum.amount ?? 0;
  const balance = calculateBalance(
    totalIncome,
    totalExpense
  );

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6 sm:p-8">
      <header>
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

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-400/30 p-5">
          <dt className="text-sm opacity-70">
            Số dư hiện tại
          </dt>
          <dd className="mt-2 text-2xl font-bold tabular-nums">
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

      <section className="rounded-xl border border-zinc-400/30 p-5">
        <h2 className="text-xl font-semibold">
          Chi tiêu theo danh mục
        </h2>

        {expensesByCategory.length === 0 ? (
          <p className="mt-4 text-sm opacity-70">
            Chưa có giao dịch chi tiêu.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-400/20">
            {expensesByCategory.map((item) => (
              <li
                key={item.category}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <span>
                  {CATEGORY_LABELS[item.category]}
                </span>
                <span className="font-medium tabular-nums">
                  {formatVND(item.amount)}
                </span>
              </li>
            ))}
          </ul>
        )} {/*lý empty state — trường hợp ứng dụng chưa có dữ liệu*/} 
      </section>

      <footer className="text-sm opacity-70">
        FP1 · Dữ liệu mẫu · Chế độ chỉ đọc
      </footer>
    </main>
  );
}