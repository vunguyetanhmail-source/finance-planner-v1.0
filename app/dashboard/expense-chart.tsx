"use client";

import { Pie, PieChart } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import {
  createExpenseBreakdown,
  formatVND,
} from "@/lib/finance";

import type { Category } from "@/generated/prisma/enums";

const chartConfig = {
  FOOD: {
    label: "Ăn uống",
    color: "#2f86dd",
  },
  TRANSPORT: {
    label: "Di chuyển",
    color: "#0f9d9d",
  },
  ENTERTAINMENT: {
    label: "Giải trí",
    color: "#a16207",
  },
  SHOPPING: {
    label: "Mua sắm",
    color: "#d8508a",
  },
  BILLS: {
    label: "Hóa đơn",
    color: "#7c68dc",
  },
  SALARY: {
    label: "Lương",
    color: "#0891b2",
  },
  INVESTMENT: {
    label: "Đầu tư",
    color: "#c98f0a",
  },
  OTHER: {
    label: "Khác",
    color: "#64748b",
  },
} satisfies ChartConfig;

const formatShare = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 1,
});

type Props = {
  expenses: {
    category: Category;
    amount: number;
  }[];
};

export function ExpenseChart({ expenses }: Props) {
  const { total, rows } =
    createExpenseBreakdown(expenses);

  const chartData = rows.map((item) => ({
    ...item,
    fill: `var(--color-${item.category})`,
  }));

  return (
    <section className="rounded-2xl bg-card p-5 text-card-foreground">
      <h2 className="text-xl font-semibold">
        Chi tiêu theo danh mục – Tháng này
      </h2>

      {total <= 0 ? (
        <p className="mt-4 text-sm opacity-70">
          Chưa có giao dịch chi tiêu trong tháng này.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm opacity-70">
            Tổng chi tiêu trong tháng
          </p>

          <p className="mt-1 text-2xl font-bold tabular-nums">
            {formatVND(total)}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6">
            <ChartContainer
              config={chartConfig}
              className="mx-auto h-[260px] w-full max-w-sm"
            >
              <PieChart accessibilityLayer>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      nameKey="category"
                      formatter={(value, name) => (
                        <>
                          <span>
                            {chartConfig[name as Category]?.label
                              ?? String(name)}
                          </span>

                          <span className="ml-auto font-medium tabular-nums">
                            {formatVND(Number(value))}
                          </span>
                        </>
                      )}
                    />
                  }
                />

                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius="60%"
                  outerRadius="95%"
                  stroke="var(--card)"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </PieChart>
            </ChartContainer>

            <div
              role="region"
              aria-label="Bảng chi tiêu theo danh mục (cuộn ngang nếu cần)"
              tabIndex={0}
              className="min-w-0 overflow-x-auto"
            >
              <table className="w-full text-sm">
                <caption className="sr-only">
                  Bảng chi tiêu theo danh mục trong tháng hiện tại
                </caption>

                <thead>
                  <tr className="border-b border-zinc-400/30">
                    <th scope="col" className="py-3 text-left">
                      Danh mục
                    </th>
                    <th scope="col" className="py-3 text-right">
                      Số tiền
                    </th>
                    <th scope="col" className="py-3 pl-3 text-right">
                      Tỷ lệ
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((item) => (
                    <tr
                      key={item.category}
                      className="border-b border-zinc-400/20"
                    >
                      <th
                        scope="row"
                        className="py-3 text-left font-normal"
                      >
                        <span
                          aria-hidden="true"
                          className="mr-2 inline-block size-3 rounded-full"
                          style={{
                            backgroundColor:
                              chartConfig[item.category].color,
                          }}
                        />

                        {chartConfig[item.category].label}
                      </th>

                      <td className="whitespace-nowrap py-3 text-right tabular-nums">
                        {formatVND(item.amount)}
                      </td>

                      <td className="py-3 pl-3 text-right">
                        {formatShare.format(item.share)}
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr className="font-semibold">
                    <th scope="row" className="py-3 text-left">
                      Tổng cộng
                    </th>

                    <td className="whitespace-nowrap py-3 text-right">
                      {formatVND(total)}
                    </td>

                    <td className="py-3 pl-3 text-right">
                      100%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}