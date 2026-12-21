// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import {
  WishlistItem,
  type WishlistRow,
} from "../app/wishlist/wishlist-item";

afterEach(cleanup);

const item: WishlistRow = {
  id: "wishlist-test-1",
  name: "Laptop",
  cost: 20000000,
  priority: "HIGH",
};

function getProgressBar() {
  return screen.getByRole("progressbar", {
    name: "Tiến độ tiết kiệm cho Laptop",
  }) as HTMLProgressElement;
}

describe("WishlistItem component", () => {
  it("renders item name, cost and priority", () => {
    render(
      <WishlistItem item={item} balance={0} />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Laptop",
      }),
    ).toBeTruthy();

    expect(
      screen.getByText(/20\.000\.000\s*₫/),
    ).toBeTruthy();

    expect(
      screen.getByText("Ưu tiên: Cao"),
    ).toBeTruthy();
  });

  it("renders 50 percent savings progress", () => {
    render(
      <WishlistItem item={item} balance={10000000} />,
    );

    expect(screen.getByText("50%")).toBeTruthy();

    const progress = getProgressBar();

    expect(progress.value).toBe(50);
    expect(progress.max).toBe(100);
  });

  it("updates progress when balance changes", () => {
    const { rerender } = render(
      <WishlistItem item={item} balance={10000000} />,
    );

    expect(getProgressBar().value).toBe(50);

    rerender(
      <WishlistItem item={item} balance={15000000} />,
    );

    expect(screen.getByText("75%")).toBeTruthy();
    expect(getProgressBar().value).toBe(75);
  });

  it("shows zero progress for a negative balance", () => {
    render(
      <WishlistItem item={item} balance={-1000000} />,
    );

    expect(screen.getByText("0%")).toBeTruthy();
    expect(getProgressBar().value).toBe(0);
  });

  it("limits progress to 100 percent", () => {
    render(
      <WishlistItem item={item} balance={25000000} />,
    );

    expect(screen.getByText("100%")).toBeTruthy();
    expect(getProgressBar().value).toBe(100);
  });
});