"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";

// Keep the server and the first hydration render identical.
function subscribe() {
  return () => {};
}

function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function ThemeSelector() {
  const hydrated = useHydrated();
  const { theme, setTheme } = useTheme();
  const selected = hydrated && (theme === "light" || theme === "dark")
    ? theme
    : "system";

  return (
    <div className="mx-auto flex w-full max-w-5xl justify-end px-6 pt-4 sm:px-8">
      <label className="flex items-center gap-2 text-sm">
        Giao diện
        <select
          value={selected}
          onChange={(event) => setTheme(event.target.value)}
          disabled={!hydrated}
          className="rounded-lg border border-zinc-400/60 bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 disabled:opacity-50"
        >
          <option value="light">Sáng</option>
          <option value="dark">Tối</option>
          <option value="system">Hệ thống</option>
        </select>
      </label>
    </div>
  );
}

function ThemedToaster() {
  const hydrated = useHydrated();
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={hydrated && resolvedTheme === "dark" ? "dark" : "light"}
      richColors
      position="top-right"
    />
  );
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemeSelector />
      {children}
      <ThemedToaster />
    </ThemeProvider>
  );
}
