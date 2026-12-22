import { contrastRatio, mix } from "@/themes/color";
import { THEME_PRESETS } from "@/themes/presets";
import { buildNativeTheme } from "~/vaho/theme";

import { HALO_STRENGTH } from "./Halo";

const AA = 4.5;
/** La primera línea queda 40 pt por debajo del centro de la luz, que se apaga a los 224. */
const AT_FIRST_LINE = 1 - 40 / 224;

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
  const glow = mix(colors.background, colors.primary, HALO_STRENGTH.header[mode] * AT_FIRST_LINE);
  expect(contrastRatio(colors.textMuted, glow)).toBeGreaterThanOrEqual(AA);
});
