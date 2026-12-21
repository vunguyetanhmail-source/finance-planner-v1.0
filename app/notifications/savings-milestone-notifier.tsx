"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { checkSavingsMilestones } from "./actions";

export async function notifySavingsMilestones() {
  try {
    const notifications =
      await checkSavingsMilestones();

    for (const item of notifications) {
      const milestones = item.milestones
        .map((milestone) => `${milestone}%`)
        .join(", ");

      const message =
        item.milestones.length === 1
          ? `Bạn đã tiết kiệm được ${milestones} cho "${item.name}"!`
          : `Bạn đã đạt các mốc ${milestones} cho "${item.name}"!`;

      toast.success(message, {
        duration: 6000,
      });
    }
  } catch (error) {
    console.error(
      "Failed to display savings notifications",
      error,
    );
  }
}

export function SavingsMilestoneNotifier() {
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) return;

    hasChecked.current = true;

    void notifySavingsMilestones();
  }, []);

  return null;
}