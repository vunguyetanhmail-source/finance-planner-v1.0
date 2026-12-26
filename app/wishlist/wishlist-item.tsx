// hiển thị tiến độ
import type { Priority } from "@/generated/prisma/enums";
import { formatVND, wishlistProgress } from "@/lib/finance";

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Thấp",
  MEDIUM: "Trung bình",
  HIGH: "Cao",
};

export type WishlistRow = {
  id: string;
  name: string;
  cost: number;
  priority: Priority;
};

export function WishlistItem({
  item,
  balance,
}: {
  item: WishlistRow;
  balance: number;
}) {
  const progress = wishlistProgress(balance, item.cost);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-semibold">{item.name}</h3>

          <p className="text-sm opacity-70">
            Ưu tiên: {PRIORITY_LABELS[item.priority]}
          </p>
        </div>

        <span className="font-medium tabular-nums">
          {formatVND(item.cost)}
        </span>
      </div>

      <div className="flex justify-between text-sm">
        <span>{progress === 100 ? "Đủ tiền rồi!" : "Tiến độ tiết kiệm"}</span>
        <span className="font-medium">{progress}%</span>
      </div>

      <progress
        value={progress}
        max={100}
        aria-label={`Tiến độ tiết kiệm cho ${item.name}`}
        className="h-3 w-full appearance-none overflow-hidden rounded-full bg-border [&::-moz-progress-bar]:bg-status-success [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-status-success"
      />
    </div>
  );
}