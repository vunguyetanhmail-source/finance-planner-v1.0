// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import { TransactionForm } from "../app/transactions/transaction-form";
import { TransactionList } from "../app/transactions/transaction-list";
import { WishlistForm } from "../app/wishlist/wishlist-form";
import { WishlistList } from "../app/wishlist/wishlist-list";

vi.mock("../app/transactions/actions", () => ({
  createTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
}));

vi.mock("../app/wishlist/actions", () => ({
  createWishlistItem: vi.fn(),
  updateWishlistItem: vi.fn(),
  deleteWishlistItem: vi.fn(),
}));

vi.mock("@/app/notifications/savings-milestone-notifier", () => ({
  notifySavingsMilestones: vi.fn(),
}));

afterEach(cleanup);

describe("Accessible forms and row actions", () => {
  it("provides a named transaction form and labels for required fields", () => {
    render(<TransactionForm />);

    const form = within(screen.getByRole("form", { name: "Thêm giao dịch" }));
    for (const name of ["Loại giao dịch", "Số tiền (VND)", "Mô tả", "Danh mục", "Ngày giao dịch"]) {
      expect(form.getByLabelText(name).getAttribute("aria-required")).toBe("true");
    }
  });

  it("provides a named wishlist form and labels for required fields", () => {
    render(<WishlistForm />);

    const form = within(screen.getByRole("form", { name: "Thêm món đồ mong muốn" }));
    for (const name of ["Tên món đồ", "Giá tiền (VND)", "Mức độ ưu tiên"]) {
      expect(form.getByLabelText(name).getAttribute("aria-required")).toBe("true");
    }
  });

  it("distinguishes transaction actions and announces the edit disclosure state", () => {
    render(
      <TransactionList transactions={[
        { id: "tx-1", type: "EXPENSE", amount: 25000, description: "Cà phê", category: "FOOD", date: "2026-12-22" },
        { id: "tx-2", type: "INCOME", amount: 125000, description: "Lương", category: "SALARY", date: "2026-12-22" },
      ]} />,
    );

    expect(screen.getByRole("button", { name: "Xóa giao dịch Cà phê" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Xóa giao dịch Lương" })).toBeTruthy();

    const edit = screen.getByRole("button", { name: "Sửa giao dịch Cà phê" });
    expect(edit.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(edit);

    const close = screen.getByRole("button", { name: "Đóng form sửa giao dịch Cà phê" });
    expect(close.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("form", { name: "Sửa giao dịch" })).toBeTruthy();

    fireEvent.click(close);
    expect(screen.queryByRole("form", { name: "Sửa giao dịch" })).toBeNull();
    expect(screen.getByRole("button", { name: "Sửa giao dịch Cà phê" }).getAttribute("aria-expanded")).toBe("false");
  });

  it("distinguishes wishlist actions and announces the edit disclosure state", () => {
    render(
      <WishlistList balance={100000} items={[
        { id: "wish-1", name: "Laptop", cost: 20000000, priority: "HIGH" },
        { id: "wish-2", name: "Sách", cost: 100000, priority: "MEDIUM" },
      ]} />,
    );

    expect(screen.getByRole("button", { name: "Xóa Laptop" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Xóa Sách" })).toBeTruthy();

    const edit = screen.getByRole("button", { name: "Sửa Laptop" });
    expect(edit.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(edit);

    const close = screen.getByRole("button", { name: "Đóng form sửa Laptop" });
    expect(close.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("form", { name: "Sửa món đồ" })).toBeTruthy();

    fireEvent.click(close);
    expect(screen.queryByRole("form", { name: "Sửa món đồ" })).toBeNull();
    expect(screen.getByRole("button", { name: "Sửa Laptop" }).getAttribute("aria-expanded")).toBe("false");
  });
});
