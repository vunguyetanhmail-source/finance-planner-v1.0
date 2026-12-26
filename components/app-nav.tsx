"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, CircleUser, Heart, LayoutDashboard } from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/transactions", label: "Giao dịch", icon: ArrowLeftRight },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/login", label: "Tài khoản", icon: CircleUser },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card p-2 md:static md:flex-col md:gap-1 md:border-0 md:bg-transparent md:p-0"
    >
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs md:flex-none md:flex-row md:justify-start md:gap-3 md:px-4 md:text-sm ${
              active
                ? "bg-accent font-semibold text-accent-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}