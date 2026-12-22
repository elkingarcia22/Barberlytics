import { describe, expect, it } from "vitest";
import { reviewText } from "../../../../scripts/lib/voice.mjs";
import { ALL_ENTRIES } from "../../registry";
import { NATIVE_IMPLEMENTATIONS } from "../nativeImplementations";
import { PIECE_DIFFS } from "./index";

type Finding = { rule: string; level: string };
const MIN_ROWS = 3;

describe("lo propio de cada pieza, web y app", () => {
  it("cada ficha trae sus filas, esté o no en la app", () => {
    const missing = ALL_ENTRIES.map((entry) => entry.id).filter((id) => (PIECE_DIFFS[id]?.length ?? 0) < MIN_ROWS);
    expect(missing).toEqual([]);
  });

  it("no hay filas de piezas que no existen (con ficha o solo en la app)", () => {
    const ids = new Set([...ALL_ENTRIES.map((entry) => entry.id), ...Object.keys(NATIVE_IMPLEMENTATIONS)]);
    expect(Object.keys(PIECE_DIFFS).filter((id) => !ids.has(id))).toEqual([]);
  });

  it("cada celda dice algo y pasa la voz (sin huecos, sin usted, frases cortas)", () => {
    const problems = Object.entries(PIECE_DIFFS).flatMap(([id, rows]) =>
      rows.flatMap((row) =>
        (["label", "web", "app"] as const).flatMap((field) => {
          const text = row[field];
          if (!text.trim()) return [`${id} › ${row.label} › ${field}: vacío`];
          const bad = (reviewText(text) as Finding[]).filter((f) => f.level === "error" || ["sin-dato", "frase-larga", "usted"].includes(f.rule));
          return bad.map((f) => `${id} › ${row.label} › ${field}: ${f.rule} «${text}»`);
        })
      )
    );
    expect(problems).toEqual([]);
  });

  it("web y app no dicen lo mismo en una fila", () => {
    const same = Object.entries(PIECE_DIFFS).flatMap(([id, rows]) => rows.filter((row) => row.web.trim() === row.app.trim()).map((row) => `${id} › ${row.label}`));
    expect(same).toEqual([]);
  });

  it("no repite etiquetas dentro de una pieza", () => {
    const dup = Object.entries(PIECE_DIFFS).filter(([, rows]) => new Set(rows.map((row) => row.label)).size !== rows.length).map(([id]) => id);
    expect(dup).toEqual([]);
  });
});
