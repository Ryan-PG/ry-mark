/** @vitest-environment jsdom */
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useTheme } from "../src/hooks/use-theme";

const startup = readFileSync(new URL("../public/theme.js", import.meta.url), "utf8");

function restoreTheme(systemDark = false) {
  runInNewContext(startup, {
    document,
    localStorage,
    window: { matchMedia: () => ({ matches: systemDark }) },
  });
}

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  vi.restoreAllMocks();
});

describe("theme restoration", () => {
  it("loads a blocking same-origin startup script allowed by production CSP", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    expect(html).toContain('<script src="/theme.js"></script>');
    expect(html.indexOf('/theme.js')).toBeLessThan(html.indexOf('<body>'));
  });

  it("restores a toggled dark preference after a page refresh", () => {
    const hook = renderHook(() => useTheme());
    act(() => hook.result.current.toggle());
    expect(localStorage.getItem("rymark.theme")).toBe("dark");
    hook.unmount();
    document.documentElement.classList.remove("dark");
    restoreTheme();
    const refreshed = renderHook(() => useTheme());
    expect(refreshed.result.current.theme).toBe("dark");
    refreshed.unmount();
  });

  it("honors saved light mode even with a dark system preference", () => {
    localStorage.setItem("rymark.theme", "light");
    document.documentElement.classList.add("dark");
    restoreTheme(true);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it.each([true, false])("uses the system preference when unset (dark=%s)", (dark) => {
    restoreTheme(dark);
    expect(document.documentElement.classList.contains("dark")).toBe(dark);
  });

  it("does not interrupt startup when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("Storage unavailable");
    });
    expect(() => restoreTheme()).not.toThrow();
  });
});
