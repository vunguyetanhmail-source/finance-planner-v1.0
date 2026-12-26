"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { trimLeadingEmptyMonths } from "@/lib/finance";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  formatVND,
  getSpendingTrend,
  type MonthlyReportRow,
} from "@/lib/finance";

const chartConfig = {
  income: { label: "Thu nhập", theme: { light: "#0c7a55", dark: "#2f9e78" } },
  expense: { label: "Chi tiêu", theme: { light: "#ef7a35", dark: "#e06c2b" } },
} satisfies ChartConfig;

const compactAmount = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const formatPercent = new Intl.NumberFormat("vi-VN", {
  style: "percent",
  maximumFractionDigits: 1,
});

type Props = {
  rows: MonthlyReportRow[];
};

export function MonthlyComparisonChart({ rows }: Props) {
  const current = rows[rows.length - 1];
  const previous = rows[rows.length - 2];
  const hasTransactions = rows.some(
    (row) => row.income > 0 || row.expense > 0,
  );

  const trend = getSpendingTrend(
    current?.expense ?? 0,
    previous?.expense ?? 0,
  );

  let trendMessage: string;
  if (trend.changeRatio === null) {
    trendMessage =
      trend.difference === 0
        ? "Hai tháng chưa ghi nhận chi tiêu."
        : `Tháng trước chưa ghi nhận chi tiêu; tháng này đã ghi nhận ${formatVND(trend.difference)} (không có cơ sở tính tỷ lệ thay đổi).`;
  } else if (trend.difference === 0) {
    trendMessage = "Chi tiêu không thay đổi so với tháng trước.";
  } else {
    const direction = trend.difference > 0 ? "tăng" : "giảm";
    trendMessage = `Chi tiêu ${direction} ${formatVND(Math.abs(trend.difference))} (${formatPercent.format(Math.abs(trend.changeRatio))}) so với tháng trước.`;
  }

  return (
    <section className="rounded-2xl bg-card p-5 text-card-foreground">
      <h2 className="text-xl font-semibold">
        So sánh thu chi – 6 tháng gần nhất
      </h2>
      <p className="mt-2 text-sm opacity-70">
        Theo tháng lịch, giờ Việt Nam. Tháng hiện tại chưa kết thúc;
        số liệu chỉ phản ánh các giao dịch đã ghi nhận.
      </p>

      {hasTransactions ? (
        <ChartContainer config={chartConfig} className="mt-4 h-[280px] w-full">
          <BarChart accessibilityLayer data={trimLeadingEmptyMonths(rows)}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickFormatter={(label: string) =>
                `${label.slice(0, 3)}${label.slice(-2)}`
              }
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={54}
              tickFormatter={(value: number) => compactAmount.format(value)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <>
                      <span>{chartConfig[name as keyof typeof chartConfig]?.label ?? String(name)}</span>
                      <span className="ml-auto font-medium tabular-nums">
                        {formatVND(Number(value))}
                      </span>
                    </>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="income"
              fill="var(--color-income)"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
              barSize={18}
            />
            <Bar
              dataKey="expense"
              fill="var(--color-expense)"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
              barSize={18}
            />
          </BarChart>
        </ChartContainer>
      ) : (
        <p className="mt-4 text-sm opacity-70">
          Chưa có giao dịch trong 6 tháng gần nhất.
        </p>
      )}

      <div className="mt-6">
        <h3 className="font-semibold">Xu hướng chi tiêu</h3>
        <p className="mt-1 text-sm">{trendMessage}</p>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer py-3 text-sm font-semibold">
          Xem bảng số liệu từng tháng
        </summary>
      <div
        role="region"
        aria-label="Bảng thu chi từng tháng (cuộn ngang nếu cần)"
        tabIndex={0}
        className="mt-4 min-w-0 overflow-x-auto"
      >
        <table className="w-full text-sm">
          <caption className="sr-only">
            Bảng thu chi từng tháng, đơn vị VND
          </caption>
          <thead>
            <tr className="border-b border-zinc-400/30">
              <th scope="col" className="py-3 text-left">Tháng</th>
              <th scope="col" className="py-3 pl-3 text-right">Thu nhập</th>
              <th scope="col" className="py-3 pl-3 text-right">Chi tiêu</th>
              <th scope="col" className="py-3 pl-3 text-right">Chênh lệch</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.month} className="border-b border-zinc-400/20">
                <th scope="row" className="whitespace-nowrap py-3 text-left font-normal">
                  {row.label}
                </th>
                <td className="whitespace-nowrap py-3 pl-3 text-right tabular-nums">
                  {formatVND(row.income)}
                </td>
                <td className="whitespace-nowrap py-3 pl-3 text-right tabular-nums">
                  {formatVND(row.expense)}
                </td>
                <td className="whitespace-nowrap py-3 pl-3 text-right tabular-nums">
                  {formatVND(row.balance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </details>
    </section>
  );
}
