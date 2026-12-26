// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";

import { AppNav } from "../components/app-nav";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

afterEach(cleanup);

describe("AppNav", () => {
  it("đánh dấu đúng trang đang mở", () => {
    vi.mocked(usePathname).mockReturnValue("/wishlist");
    render(<AppNav />);

    const active = screen.getByRole("link", { name: "Wishlist" });
    expect(active.getAttribute("aria-current")).toBe("page");

    const other = screen.getByRole("link", { name: "Giao dịch" });
    expect(other.getAttribute("aria-current")).toBeNull();
  });
});