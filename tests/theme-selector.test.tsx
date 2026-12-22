// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useTheme } from "next-themes";
import { ThemeSelector } from "../components/app-theme";

vi.mock("next-themes", () => ({
  useTheme: vi.fn(),
  ThemeProvider: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function mockTheme(theme: string) {
  const setTheme = vi.fn();
  vi.mocked(useTheme).mockReturnValue({
    theme,
    themes: ["light", "dark", "system"],
    setTheme,
  });
  return setTheme;
}

describe("ThemeSelector component", () => {
  it("shows three options and the active preference", () => {
    mockTheme("dark");
    render(<ThemeSelector />);

    const select = screen.getByRole("combobox", {
      name: "Giao diện",
    }) as HTMLSelectElement;

    expect(select.disabled).toBe(false);
    expect(select.value).toBe("dark");
    expect(screen.getAllByRole("option").map((option) => option.textContent))
      .toEqual(["Sáng", "Tối", "Hệ thống"]);
  });

  it.each(["light", "dark", "system"])("switches preference to %s", (nextTheme) => {
    const setTheme = mockTheme(nextTheme === "light" ? "dark" : "light");
    render(<ThemeSelector />);
    fireEvent.change(screen.getByRole("combobox", { name: "Giao diện" }), {
      target: { value: nextTheme },
    });

    expect(setTheme).toHaveBeenCalledWith(nextTheme);
    expect(setTheme).toHaveBeenCalledTimes(1);
  });
});
