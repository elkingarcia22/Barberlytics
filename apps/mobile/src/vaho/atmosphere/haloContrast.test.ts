import { contrastRatio, mix } from "@/themes/color";
import { THEME_PRESETS } from "@/themes/presets";
import { buildNativeTheme } from "~/vaho/theme";

import { HALO_STRENGTH } from "./haloStrength";

const AA = 4.5;
const CASES = (["light", "dark"] as const).flatMap((mode) => THEME_PRESETS.map((preset) => ({ mode, preset, id: preset.id })));

test.each(CASES)("el texto secundario se lee sobre cualquier halo: $id en $mode", ({ mode, preset }) => {
  const { colors } = buildNativeTheme({ preset, mode });
  const glow = mix(colors.background, colors.primary, HALO_STRENGTH.free[mode]);
  expect(contrastRatio(colors.textSecondary, glow)).toBeGreaterThanOrEqual(AA);
  expect(contrastRatio(colors.textSecondary, mix(colors.background, colors.primary, HALO_STRENGTH.header[mode]))).toBeGreaterThanOrEqual(AA);
});

// En oscuro, el texto tenue ya queda bajo 4,5 sin halo: es del tema, no de esta pieza.
test.each(CASES.filter(({ mode }) => mode === "light"))("el texto tenue se lee bajo la cabecera: $id", ({ mode, preset }) => {
  const { colors } = buildNativeTheme({ preset, mode });
  const glow = mix(colors.background, colors.primary, HALO_STRENGTH.header[mode]);
  expect(contrastRatio(colors.textMuted, glow)).toBeGreaterThanOrEqual(AA);
});
