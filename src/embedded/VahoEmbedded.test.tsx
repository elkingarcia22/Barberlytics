import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { useLocale } from "@/i18n";
import { buildThemeTokens, contrastRatio, hslToHex, readableForeground } from "@/themes";
import { BARBERLYTICS_ACCENT, BARBERLYTICS_PRESET } from "./barberlyticsPreset";
import { VahoEmbedded } from "./VahoEmbedded";

const root = document.documentElement;

function Language() {
  return <p>{useLocale().locale}</p>;
}

afterEach(() => root.classList.remove("dark"));

describe("VahoEmbedded", () => {
  test("sigue el modo de la app sin cambiar sus clases, y al desmontarse no deja variables", async () => {
    const { unmount } = render(<VahoEmbedded locale="es">x</VahoEmbedded>);
    expect(root.style.getPropertyValue("--color-brand")).toBe(buildThemeTokens(BARBERLYTICS_PRESET, "light")["--color-brand"]);
    await act(async () => {
      root.classList.add("dark");
      await Promise.resolve();
    });
    expect(root.style.getPropertyValue("--color-brand")).toBe(buildThemeTokens(BARBERLYTICS_PRESET, "dark")["--color-brand"]);
    expect(root.className).toBe("dark");
    unmount();
    expect(root.style.length).toBe(0);
  });

  test("usa el idioma que le dan; no toca el `lang` del documento ni guarda nada", () => {
    localStorage.clear();
    const lang = root.lang;
    const { rerender } = render(<VahoEmbedded locale="en"><Language /></VahoEmbedded>);
    expect(screen.getByText("en")).toBeInTheDocument();
    rerender(<VahoEmbedded locale="es"><Language /></VahoEmbedded>);
    expect(screen.getByText("es")).toBeInTheDocument();
    expect(root.lang).toBe(lang);
    expect(localStorage).toHaveLength(0);
  });
});

describe("el tema de Barberlytics se lee", () => {
  const toHex = (channels: string) => {
    const [h, s, l] = channels.split(" ").map((part) => Number.parseFloat(part));
    return hslToHex({ h, s, l });
  };

  test.each(["light", "dark"] as const)("en %s", (mode) => {
    const tokens = buildThemeTokens(BARBERLYTICS_PRESET, mode);
    expect(contrastRatio(tokens["--color-brand"], toHex(tokens["--primary-foreground"]))).toBeGreaterThanOrEqual(4.5);
    for (const surface of [tokens["--color-bg-app"], tokens["--color-surface"]]) {
      expect(contrastRatio(tokens["--color-brand"], surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(tokens["--color-text-primary"], surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(tokens["--color-text-secondary"], surface)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("y el texto sobre el amarillo también", () => {
    expect(contrastRatio(BARBERLYTICS_ACCENT, readableForeground(BARBERLYTICS_ACCENT))).toBeGreaterThanOrEqual(4.5);
  });
});
