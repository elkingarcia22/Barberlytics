import { expect, test } from "vitest";
import { buildThemeTokens } from "@/themes/buildTokens";
import { contrastRatio, hslToHex, mix } from "@/themes/color";
import { THEME_PRESETS } from "@/themes/presets";
import { SELECTED_SEGMENT } from "./selectedSegment";

const TINT = 0.12;
const CASES = THEME_PRESETS.flatMap((preset) => (["light", "dark"] as const).map((mode) => [preset.id, mode, preset] as const));

test.each(CASES)("%s en %s: el texto del elegido pasa 4,5:1 sobre su tinte", (_id, mode, preset) => {
  expect(SELECTED_SEGMENT).toContain(`bg-primary/[${TINT}]`);
  const tokens = buildThemeTokens(preset, mode);
  const [h, s, l] = tokens["--primary-text"].split(" ").map(Number.parseFloat);
  for (const background of ["--color-bg-app", "--color-surface"]) {
    expect(contrastRatio(hslToHex({ h, s, l }), mix(tokens[background], tokens["--color-brand"], TINT))).toBeGreaterThanOrEqual(4.5);
  }
});
