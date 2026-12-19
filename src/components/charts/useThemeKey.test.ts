import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useThemeKey } from "./useThemeKey";

const root = document.documentElement;

afterEach(() => {
  root.style.removeProperty("--font-body");
  Reflect.deleteProperty(document, "fonts");
});

describe("useThemeKey", () => {
  it("cambia cuando solo cambia la tipografía", async () => {
    root.style.setProperty("--font-body", "Inter");
    const { result } = renderHook(() => useThemeKey());
    const before = result.current;

    act(() => root.style.setProperty("--font-body", "Geist"));

    await waitFor(() => expect(result.current).not.toBe(before));
  });

  it("cambia cuando termina de descargarse una fuente", () => {
    const faces: { status: string }[] = [];
    const fonts = Object.assign(new EventTarget(), { [Symbol.iterator]: () => faces[Symbol.iterator]() });
    Object.defineProperty(document, "fonts", { value: fonts, configurable: true });
    const { result } = renderHook(() => useThemeKey());
    const before = result.current;

    faces.push({ status: "loaded" });
    act(() => void fonts.dispatchEvent(new Event("loadingdone")));

    expect(result.current).not.toBe(before);
  });
});
