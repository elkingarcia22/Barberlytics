import { contrastRatio, mix } from "@/themes/color";
import { THEME_PRESETS } from "@/themes/presets";
import { buildNativeTheme } from "~/vaho/theme";

import { SHAPE_CONTRAST, TEXT_CONTRAST } from "./readable";

const CASES = (["light", "dark"] as const).flatMap((mode) => THEME_PRESETS.map((preset) => ({ mode, preset, id: preset.id })));

test.each(CASES)("lo que se lee llega a 4,5 y lo que se ve, a 3: $id en $mode", ({ mode, preset }) => {
  const { colors: c } = buildNativeTheme({ preset, mode });
  const failures: string[] = [];
  const check = (name: string, front: string, back: string, min: number) => {
    const ratio = contrastRatio(front, back);
    if (ratio < min) failures.push(`${name}: ${ratio.toFixed(2)}`);
  };

  for (const [where, surface] of [["fondo", c.background], ["tarjeta", c.card]] as const) {
    const over = (tint: string, strength: number) => mix(surface, tint, strength);
    check(`texto tenue en ${where}`, c.textMuted, surface, TEXT_CONTRAST);
    check(`marca como texto en ${where}`, c.primaryText, surface, TEXT_CONTRAST);
    check(`Button y Badge destructive en ${where}`, c.destructiveText, over(c.destructive, 0.1), TEXT_CONTRAST);
    check(`Badge neutral en ${where}`, c.textMuted, over(c.muted, 0.5), TEXT_CONTRAST);
    check(`Badge caution en ${where}`, c.cautionText, over(c.statusCaution, 0.15), TEXT_CONTRAST);
    check(`Badge warning en ${where}`, c.warningText, over(c.statusWarning, 0.15), TEXT_CONTRAST);
    check(`Badge negative en ${where}`, c.destructiveText, over(c.negative, 0.1), TEXT_CONTRAST);
    check(`Badge positive en ${where}`, c.successText, over(c.positive, 0.1), TEXT_CONTRAST);
    check(`Badge info en ${where}`, c.infoText, over(c.statusInfo, 0.1), TEXT_CONTRAST);
    check(`DeltaPill en ${where}`, c.primaryText, over(c.primary, 0.1), TEXT_CONTRAST);
    check(`borde de un campo en ${where}`, c.input, surface, SHAPE_CONTRAST);
    check(`borde de una casilla en ${where}`, c.borderStrong, surface, SHAPE_CONTRAST);
    check(`borde con error en ${where}`, c.destructive, surface, SHAPE_CONTRAST);
    check(`foco en ${where}`, c.ring, surface, SHAPE_CONTRAST);
  }
  check("texto tenue en un relleno", c.textMuted, c.muted, TEXT_CONTRAST);
  check("marca como texto en un relleno", c.primaryText, c.muted, TEXT_CONTRAST);
  check("letra sobre la marca", c.primaryForeground, c.primary, TEXT_CONTRAST);
  // Las tres acciones de SwipeRow y el botón que borra de una alerta.
  check("deslizar, normal", c.background, c.textSecondary, TEXT_CONTRAST);
  check("deslizar, positiva", c.successForeground, c.success, TEXT_CONTRAST);
  check("deslizar, destructiva", c.destructiveForeground, c.destructive, TEXT_CONTRAST);

  expect(failures).toEqual([]);
  // Se sigue distinguiendo del texto secundario: tenue es menos, no igual.
  expect(contrastRatio(c.textMuted, c.background)).toBeLessThan(contrastRatio(c.textSecondary, c.background));
});
