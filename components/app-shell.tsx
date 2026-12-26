import type { ReactNode } from "react";
import Link from "next/link";

import { AppNav } from "./app-nav";
import { ThemeSelector } from "./app-theme";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <header className="flex items-center justify-between gap-4 p-4 md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:flex-col md:items-stretch md:justify-start md:gap-6 md:bg-card">
        <Link href="/dashboard" className="text-lg font-bold md:px-4">
          Finance Planner
        </Link>

        <AppNav />

        <div className="md:mt-auto md:px-4">
          <ThemeSelector />
        </div>
      </header>

      <div className="min-w-0 flex-1 pb-24 md:pb-0">{children}</div>
    </div>
  );
}