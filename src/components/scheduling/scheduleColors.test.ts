import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { scheduleColorHex, scheduleColorProps, SCHEDULE_HUES } from "./scheduleColors";

describe("la paleta de la agenda", () => {
  it("son los mismos matices que las clases de schedule.css", () => {
    const css = readFileSync(join(__dirname, "schedule.css"), "utf8");
    const rows = [...css.matchAll(/schedule-color-(\d+) \{ --schedule-color: (\d+) calc\((\d+)%.*?\) (\d+)%/g)];
    expect(rows.map(([, , h, s, l]) => ({ h: Number(h), s: Number(s), l: Number(l) }))).toEqual(SCHEDULE_HUES);
  });

  it("da la vuelta al pasar de doce", () => {
    expect(scheduleColorHex(13)).toBe(scheduleColorHex(1));
    expect(scheduleColorHex(0)).toBe(scheduleColorHex(12));
  });

  it("un color propio va por estilo, marcado si es claro; un índice, por su clase", () => {
    expect(scheduleColorProps(2)).toEqual({ className: "schedule-color-2" });
    expect(scheduleColorProps("#CE3496")).toEqual({ className: "", style: { "--schedule-color": "322 61.1% 50.6%" } });
    expect(scheduleColorProps("#F9DD8F").className).toBe("schedule-color-pale");
    expect(scheduleColorHex("#CE3496", 0.5)).toBe("#CE3496");
  });
});
