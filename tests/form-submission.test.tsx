// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

import {
  createTransaction,
  updateTransaction,
} from "../app/transactions/actions";
import { TransactionForm } from "../app/transactions/transaction-form";
import { createWishlistItem } from "../app/wishlist/actions";
import { WishlistForm } from "../app/wishlist/wishlist-form";

vi.mock("../app/transactions/actions", () => ({
  createTransaction: vi.fn(),
  updateTransaction: vi.fn(),
}));

vi.mock("../app/wishlist/actions", () => ({
  createWishlistItem: vi.fn(),
  updateWishlistItem: vi.fn(),
}));

vi.mock("@/app/notifications/savings-milestone-notifier", () => ({
  notifySavingsMilestones: vi.fn(),
}));

function field(label: string) {
  return screen.getByLabelText<HTMLInputElement | HTMLSelectElement>(label);
}

function fill(values: Record<string, string>) {
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(field(label), { target: { value } });
  }
}

function expectValues(values: Record<string, string>) {
  for (const [label, value] of Object.entries(values)) {
    expect(field(label).value, label).toBe(value);
  }
}

function submit(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

const INCOME = {
  "Loại giao dịch": "INCOME",
  "Số tiền (VND)": "-5",
  "Mô tả": "Lương tháng 12",
  "Danh mục": "SALARY",
  "Ngày giao dịch": "2026-12-20",
};

beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

describe("TransactionForm submission", () => {
  it("keeps every field when validation fails", async () => {
    vi.mocked(createTransaction).mockResolvedValue({
      ok: false,
      errors: { amount: ["Phải lớn hơn 0"] },
    });
    render(<TransactionForm />);

    fill(INCOME);
    submit("Thêm giao dịch");

    await screen.findByText("Phải lớn hơn 0");
    expectValues(INCOME);
  });

  it("restores the defaults after a transaction is created", async () => {
    vi.mocked(createTransaction).mockResolvedValue({
      ok: true,
      message: "Đã thêm giao dịch",
    });
    render(<TransactionForm />);

    fill({ ...INCOME, "Số tiền (VND)": "5000" });
    submit("Thêm giao dịch");

    await screen.findByText("Đã thêm giao dịch");
    expectValues({
      "Loại giao dịch": "EXPENSE",
      "Số tiền (VND)": "",
      "Mô tả": "",
      "Danh mục": "FOOD",
      "Ngày giao dịch": "",
    });
  });

  it("submits the same type and category when saved twice", async () => {
    vi.mocked(updateTransaction).mockResolvedValue({
      ok: true,
      message: "Đã cập nhật giao dịch",
    });
    render(
      <TransactionForm
        transaction={{
          id: "tx-1",
          values: {
            type: "INCOME",
            amount: "5000",
            description: "Lương tháng 12",
            category: "SALARY",
            date: "2026-12-20",
          },
        }}
      />,
    );

    submit("Lưu thay đổi");
    await screen.findByText("Đã cập nhật giao dịch");
    submit("Lưu thay đổi");
    await waitFor(() => expect(updateTransaction).toHaveBeenCalledTimes(2));

    const secondSubmission = vi.mocked(updateTransaction).mock.calls[1][1];
    expect(Object.fromEntries(secondSubmission)).toEqual({
      id: "tx-1",
      type: "INCOME",
      amount: "5000",
      description: "Lương tháng 12",
      category: "SALARY",
      date: "2026-12-20",
    });
  });
});

describe("WishlistForm submission", () => {
  it("keeps every field when validation fails", async () => {
    vi.mocked(createWishlistItem).mockResolvedValue({
      ok: false,
      errors: { cost: ["Phải lớn hơn 0"] },
    });
    render(<WishlistForm />);

    const values = {
      "Tên món đồ": "Laptop",
      "Giá tiền (VND)": "-1",
      "Mức độ ưu tiên": "HIGH",
    };
    fill(values);
    submit("Thêm món đồ");

    await screen.findByText("Phải lớn hơn 0");
    expectValues(values);
  });
});
