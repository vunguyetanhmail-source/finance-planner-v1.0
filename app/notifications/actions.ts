"use server";

import { requireUser } from "../../lib/dal";

import {
  calculateBalance,
  getNewSavingsMilestones,
} from "../../lib/finance";

type SavingsNotification = {
  itemId: string;
  name: string;
  milestones: number[];
};

export async function checkSavingsMilestones():
  Promise<SavingsNotification[]> {

  const user = await requireUser();

  const notifications: SavingsNotification[] = [];

  try {
    const { prisma } = await import("../../lib/prisma");

    const [totals, items] = await Promise.all([
      prisma.transaction.groupBy({
        by: ["type"],
        where: {
          userId: user.id,
        },
        _sum: {
          amount: true,
        },
      }), // nhóm các giao dịch theo INCOME và EXPENSE, sau đó tính tổng số tiền của mỗi nhóm ngay tại database

      prisma.wishlistItem.findMany({
        where: {
          userId: user.id,
          lastNotifiedMilestone: {
            lt: 100, // Những món đã được thông báo mốc 100% không cần kiểm tra lại.
          },
        },
        select: {
          id: true,
          name: true,
          cost: true,
          lastNotifiedMilestone: true,
        },
      }),
    ]);

    const income = totals.find(
      (item) => item.type === "INCOME",
    )?._sum.amount ?? 0;

    const expense = totals.find(
      (item) => item.type === "EXPENSE",
    )?._sum.amount ?? 0;

    const balance = calculateBalance(income, expense);

    for (const item of items) {
      const milestones = getNewSavingsMilestones(
        balance,
        item.cost,
        item.lastNotifiedMilestone,
      );

      if (milestones.length === 0) {
        continue;
      }

      const highestMilestone =
        milestones[milestones.length - 1];

      try {
        const result = await prisma.wishlistItem.updateMany({
          where: {
            id: item.id,
            userId: user.id,
            cost: item.cost,
            lastNotifiedMilestone:
              item.lastNotifiedMilestone,
          },
          data: {
            lastNotifiedMilestone: highestMilestone, // Nếu người dùng tăng từ 40% lên 80%, hàm trả về [50, 75] và database chỉ cần lưu 75.
          },
        });

        if (result.count === 1) {
          notifications.push({
            itemId: item.id,
            name: item.name,
            milestones,
          });
        }
      } catch (error) {
        console.error(
          "Failed to record savings milestone",
          error,
        );
      }
    }
  } catch (error) {
    console.error(
      "Failed to check savings milestones",
      error,
    );
  }

  return notifications;
}