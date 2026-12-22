import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nativeDemoId } from "../../mobile/nativePreview";
import { mobileInfo } from "../../mobile/mobilePlatform";
import { findEntry } from "../../registry";
import { CLASSES, LARGE_TEXT_SCALE, TEXT_CAPS, TOUCH, TRANSFORMATIONS, cappedScale, missingPerSide, reachOf } from "./mobileData";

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

describe("las piezas de muestra existen", () => {
  it.each(TRANSFORMATIONS)("$label", ({ web, app }) => {
    expect(findEntry(web.piece)).toBeDefined();
    expect(nativeDemoId(app.piece)).toBeDefined();
  });
  it.each(CLASSES)("$clase", ({ clase, sample }) => {
    for (const id of sample) expect(mobileInfo(id)?.clase, id).toBe(clase);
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
