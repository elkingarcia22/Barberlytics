import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nativeDemoId } from "../../mobile/nativePreview";
import { ARENA_RULES, GESTURES, SPRINGS, THRESHOLDS, arenaVerdict, releaseOutcome, springCurve, springSettleMs } from "./gesturesData";

const pathOf = (source: string) => (source.startsWith("src/") ? source : `apps/mobile/src/vaho/${source}`);
const read = (source: string) => readFileSync(pathOf(source), "utf8");

describe("los números de los gestos salen del código", () => {
  const facts = GESTURES.flatMap((gesture) => gesture.facts.map((fact) => ({ name: `${gesture.name}: ${fact.label}`, ...fact })));

  it.each(facts)("$name", ({ source, proof }) => {
    expect(existsSync(pathOf(source))).toBe(true);
    expect(read(source)).toContain(proof);
  });

  it.each(SPRINGS)("resorte $label", ({ source, proof }) => {
    expect(read(source)).toContain(proof);
  });

  it("los límites de quién se queda con el dedo son los de la app", () => {
    const [chart, period] = ARENA_RULES;
    expect(read("charts/useScrub.ts")).toContain(`TAKE_X = ${chart.takeX}`);
    expect(read("charts/useScrub.ts")).toContain(`GIVE_UP_Y = ${chart.giveUpY}`);
    expect(read("date/PeriodSwipe.tsx")).toContain(`activeOffsetX: [-${period.takeX}, ${period.takeX}]`);
    expect(read("date/PeriodSwipe.tsx")).toContain(`failOffsetY: [-${period.giveUpY}, ${period.giveUpY}]`);
  });

  it("cada gesto tiene su pieza viva en la app y otra forma de hacerlo", () => {
    for (const gesture of GESTURES) {
      expect(nativeDemoId(gesture.piece.id), gesture.id).toBeDefined();
      expect(gesture.alternative.length, gesture.id).toBeGreaterThan(10);
    }
  });
});

describe("releaseOutcome", () => {
  const [row, period, sheet] = THRESHOLDS;

  it("por debajo de la primera marca vuelve a su sitio", () => {
    expect(releaseOutcome(row, 39, 3000).mark).toBeNull();
  });
  it("cada marca hace lo suyo", () => {
    expect(releaseOutcome(row, 40, 0).mark?.label).toBe("Abre");
    expect(releaseOutcome(row, 198, 0).mark?.label).toBe("Ejecuta");
  });
  it("un tirón vale aunque el recorrido sea corto", () => {
    expect(releaseOutcome(period, 20, 900)).toMatchObject({ byFling: true });
    expect(releaseOutcome(sheet, 20, 900).mark).toBeNull();
    expect(releaseOutcome(sheet, 40, 900)).toMatchObject({ byFling: true });
  });
});

describe("arenaVerdict", () => {
  it("gana quien cruza primero su límite", () => {
    const [chart] = ARENA_RULES;
    expect(arenaVerdict(chart, 4, 4)).toBe("waiting");
    expect(arenaVerdict(chart, 9, 4)).toBe("gesture");
    expect(arenaVerdict(chart, 3, -13)).toBe("page");
  });
});

describe("springCurve", () => {
  it("arranca en 0 y termina en 1", () => {
    for (const spring of SPRINGS) {
      const curve = springCurve(spring, 2);
      expect(curve[0]).toBe(0);
      expect(curve.at(-1)).toBeCloseTo(1, 3);
      expect(springSettleMs(spring)).toBeGreaterThan(100);
      expect(springSettleMs(spring)).toBeLessThan(800);
    }
  });
});
