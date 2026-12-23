import { contrastRatio } from "@/themes/color";
import { THEME_PRESETS } from "@/themes/presets";
import { buildNativeTheme } from "~/vaho/theme";

const VISIBLE = 1.12;
const AA = 4.5;
const CASES = (["light", "dark"] as const).flatMap((mode) => THEME_PRESETS.map((preset) => ({ mode, preset, id: preset.id })));

test.each(CASES)("los rellenos suaves se ven sobre el fondo y la tarjeta: $id en $mode", ({ mode, preset }) => {
  const { colors } = buildNativeTheme({ preset, mode });
  for (const fill of [colors.muted, colors.secondary, colors.surfaceMuted, colors.tabTrack]) {
    expect(contrastRatio(fill, colors.background)).toBeGreaterThanOrEqual(VISIBLE);
    expect(contrastRatio(fill, colors.card)).toBeGreaterThanOrEqual(VISIBLE);
    expect(contrastRatio(colors.textPrimary, fill)).toBeGreaterThanOrEqual(AA);
    expect(contrastRatio(colors.textSecondary, fill)).toBeGreaterThanOrEqual(AA);
  }
});

test.each(CASES)("los tonos de texto se leen sobre el fondo: $id en $mode", ({ mode, preset }) => {
  const { colors } = buildNativeTheme({ preset, mode });
  for (const tone of [colors.successText, colors.warningText, colors.destructiveText]) {
    expect(contrastRatio(tone, colors.background)).toBeGreaterThanOrEqual(AA);
  }
});
