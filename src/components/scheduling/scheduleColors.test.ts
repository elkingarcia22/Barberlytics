import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { scheduleColorHex, SCHEDULE_HUES } from "./scheduleColors";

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
});
