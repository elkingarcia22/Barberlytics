import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { reviewText } from "../../../../scripts/lib/voice.mjs";
import { ASPECTS } from "./spec";
import { PIECE_SPECS } from "./fichas";
import { ALL_ENTRIES } from "../../registry";
import { NATIVE_IMPLEMENTATIONS } from "../nativeImplementations";

type Finding = { rule: string; level: string };
const ROOT = resolve(__dirname, "../../../..");
const MIN_REFERENCES = 3;

describe("ficha móvil investigada", () => {
  const specs = Object.entries(PIECE_SPECS);

  it("toda ficha y toda pieza nativa tiene su investigación", () => {
    const ids = new Set([...ALL_ENTRIES.map((entry) => entry.id), ...Object.keys(NATIVE_IMPLEMENTATIONS)]);
    expect([...ids].filter((id) => !PIECE_SPECS[id])).toEqual([]);
  });

  it("cada pieza tiene los siete aspectos, con texto en los dos lados", () => {
    const holes = specs.flatMap(([id, spec]) =>
      ASPECTS.flatMap((aspect) => (["web", "app"] as const).filter((side) => !spec.aspects[aspect.id]?.[side]?.trim()).map((side) => `${id} › ${aspect.label} › ${side}`))
    );
    expect(holes).toEqual([]);
  });

  it("cada pieza tiene su investigación y al menos tres referencias con enlace", () => {
    const bad = specs.flatMap(([id, spec]) => [
      ...(existsSync(resolve(ROOT, `docs/movil/piezas/${id}.md`)) ? [] : [`${id}: falta docs/movil/piezas/${id}.md`]),
      ...(spec.references.length >= MIN_REFERENCES ? [] : [`${id}: ${spec.references.length} referencias`]),
      ...spec.references.filter((ref) => !/^https:\/\//.test(ref.url)).map((ref) => `${id}: enlace sin https (${ref.system})`),
    ]);
    expect(bad).toEqual([]);
  });

  it("las celdas pasan la voz (sin huecos, frases cortas, sin usted)", () => {
    const problems = specs.flatMap(([id, spec]) =>
      ASPECTS.flatMap((aspect) =>
        (["web", "app"] as const).flatMap((side) => {
          const text = spec.aspects[aspect.id]?.[side] ?? "";
          return (reviewText(text) as Finding[])
            .filter((f) => f.level === "error" || ["sin-dato", "frase-larga", "usted"].includes(f.rule))
            .map((f) => `${id} › ${aspect.label} › ${side}: ${f.rule} «${text}»`);
        })
      )
    );
    expect(problems).toEqual([]);
  });

  it("web y app no dicen lo mismo en un aspecto", () => {
    const same = specs.flatMap(([id, spec]) => ASPECTS.filter((aspect) => spec.aspects[aspect.id]?.web.trim() === spec.aspects[aspect.id]?.app.trim()).map((aspect) => `${id} › ${aspect.label}`));
    expect(same).toEqual([]);
  });
});
