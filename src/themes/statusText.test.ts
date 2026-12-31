import resolveConfig from "tailwindcss/resolveConfig";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
// @ts-expect-error: la configuración es JavaScript sin tipos.
import tailwindConfig from "../../tailwind.config.js";

/**
 * Un estado como texto pinta su tono legible, no el color puro: `text-warning` sobre blanco daba 1,9:1.
 * Los fondos y los bordes siguen con el color de siempre.
 */
const theme = resolveConfig(tailwindConfig as never).theme as unknown as Record<"textColor" | "backgroundColor", Record<string, Record<string, string>>>;

test.each(["success", "warning", "destructive", "info"])("text-%s usa el tono legible y bg-%s el color puro", (name) => {
  expect(theme.textColor[name].DEFAULT).toBe(`var(--${name}-text)`);
  expect(theme.backgroundColor[name].DEFAULT).toContain(`--${name})`);
  // Las demás variantes del color (`-foreground`) siguen existiendo para el texto.
  expect(theme.textColor[name].foreground).toBe(theme.backgroundColor[name].foreground);
});

test.each(["positive", "warning", "caution", "negative", "info"])("text-status-%s usa el tono legible", (name) => {
  expect(theme.textColor.status[name]).toMatch(/^var\(--\w+-text\)$/);
});

test("ninguna regla global pisa con !important el color del cromo ni el del texto inverso", () => {
  const css = readFileSync("src/styles/globals.css", "utf8");
  expect(css).not.toMatch(/\.(bg-nav|text-nav-foreground|text-text-inverse)\s*\{[^}]*!important/);
});
