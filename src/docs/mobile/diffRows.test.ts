import { describe, expect, it } from "vitest";
import { reviewText } from "../../../scripts/lib/voice.mjs";
import { allMobileInfo } from "./mobilePlatform";
import { appChangeText, baseDiffTexts } from "./diffRows";

describe("Diferencias con la web / con la app", () => {
  const all = allMobileInfo();

  it("todas las fichas traen las mismas filas", () => {
    const labels = new Set(all.map((info) => baseDiffTexts(info, "import x").map((row) => row.label).join("|")));
    expect([...labels]).toHaveLength(1);
  });

  it("ninguna celda queda vacía ni con una raya suelta (voz › Nada vacío)", () => {
    const empty = all.flatMap((info) =>
      baseDiffTexts(info, "import x").flatMap((row) =>
        (["web", "app"] as const)
          .filter((side) => !row[side].trim() || reviewText(row[side]).some((finding: { rule: string }) => finding.rule === "sin-dato"))
          .map((side) => `${info.id} › ${row.label} › ${side}: «${row[side]}»`)
      )
    );
    expect(empty).toEqual([]);
  });

  it("la nota de la app en el comparador siempre dice algo", () => {
    expect(all.filter((info) => appChangeText(info).trim().length < 12).map((info) => info.id)).toEqual([]);
  });

  it("la voz marca los huecos", () => {
    for (const hole of ["—", "-", "N/A", "No aplica", "Igual"]) expect(reviewText(hole).map((finding: { rule: string }) => finding.rule)).toContain("sin-dato");
    expect(reviewText("No aplica: la app no tiene tooltip").map((finding: { rule: string }) => finding.rule)).not.toContain("sin-dato");
  });
});
