import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nativeDemoId } from "../../mobile/nativePreview";
import { findEntry } from "../../registry";
import { MISTAKES, OFFLINE_ACTIONS, blockedReason, connectionText } from "./usabilityData";
import { AGENDA_LAYERS, anchorOf, PHONE_EDGE_SRC } from "./agendaLayers";
import { LAYERS } from "./usageData";
import { PERSON_SETTINGS, READER_STOPS } from "./accessibilityData";
import { LARGE_TEXT_SCALE, TEXT_CAPS, TOUCH, cappedScale, missingPerSide, reachOf } from "./mobileData";

const read = (path: string) => readFileSync(`apps/mobile/src/vaho/${path}`, "utf8");

describe("los números de Móvil salen del código de la app", () => {
  it("el blanco del dedo", () => {
    expect(read("primitives/VahoPressable.tsx")).toContain(`ios: ${TOUCH.ios}, android: ${TOUCH.android}`);
  });
  it("los topes de la letra grande", () => {
    const scale = read("typography/scale.ts");
    expect(scale).toContain(`h2: ${TEXT_CAPS.h2},`);
    expect(scale).toContain(`chrome: ${TEXT_CAPS.chrome},`);
    expect(scale).toContain(`body: ${TEXT_CAPS.body},`);
    expect(scale).toContain(`LARGE_TEXT_SCALE = ${LARGE_TEXT_SCALE}`);
  });
});

describe("lo que se cuenta es lo que hace la app", () => {
  it("la franja sin conexión y el motivo del botón", () => {
    const network = read("device/network.ts");
    const banner = read("device/OfflineBanner.tsx");
    expect(network).toContain("`Sin conexión. ${action} necesita internet.`");
    expect(blockedReason("Cobrar")).toBe("Sin conexión. Cobrar necesita internet.");
    for (const text of ["Sin conexión.", "De nuevo en línea.", "Ves lo de las"]) expect(banner).toContain(text);
    expect(OFFLINE_ACTIONS.map((action) => action.policy)).toEqual(["queue", "queue", "block", "block"]);
  });
  it("un cambio en singular, varios en plural", () => {
    expect(connectionText("offline", 1)).toContain("1 cambio espera.");
    expect(connectionText("offline", 2)).toContain("2 cambios esperan.");
    expect(connectionText("offline", 0)).toBe("Sin conexión. Ves lo de las 9:40.");
  });
  it("los ajustes de la persona", () => {
    const sources: Record<string, string> = { useBoldText: "typography/Text.tsx", useReducedMotion: "actions/ActionFab.tsx", usePlainBackdrop: "atmosphere/Halo.tsx", StatusBadge: "data-display/StatusBadge.tsx" };
    for (const { code } of PERSON_SETTINGS) expect(read(sources[code]), code).toContain(code);
  });
  it("el lector hace menos paradas con las filas agrupadas", () => {
    expect(READER_STOPS.grouped).toHaveLength(4);
    expect(READER_STOPS.loose).toHaveLength(12);
  });
});

describe("las piezas de muestra existen", () => {
  it.each(MISTAKES)("$title", ({ piece }) => {
    expect(nativeDemoId(piece)).toBe(piece);
  });
  it.each(LAYERS)("$name", ({ piece }) => {
    expect(findEntry(piece)).toBeDefined();
  });
});

describe("el celular por capas", () => {
  it("cada capa tiene su imagen", () => {
    expect([PHONE_EDGE_SRC, ...AGENDA_LAYERS.map(({ src }) => src)].filter((src) => !existsSync(`public${src}`))).toEqual([]);
  });
  it("los nombres no se montan al desarmarse", () => {
    const heights = AGENDA_LAYERS.map((layer) => anchorOf(layer).y).sort((a, b) => a - b);
    const gaps = heights.slice(1).map((y, index) => y - heights[index]);
    expect(Math.min(...gaps)).toBeGreaterThan(45);
  });
});

describe("las cuentas", () => {
  it("lo que falta por lado", () => {
    expect(missingPerSide(28, 44)).toBe(8);
    expect(missingPerSide(52, 44)).toBe(0);
  });
  it("el pulgar llega abajo, no a la esquina contraria", () => {
    expect(reachOf(0.6, 0.85, "right")).toBe("easy");
    expect(reachOf(0.05, 0.05, "right")).toBe("hard");
    expect(reachOf(0.95, 0.05, "left")).toBe("hard");
  });
  it("el tope solo frena si lo hay", () => {
    expect(cappedScale(3, 2)).toBe(2);
    expect(cappedScale(3, 0)).toBe(3);
  });
});
