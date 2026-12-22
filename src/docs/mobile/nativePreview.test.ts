import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { frameHeight, nativeDemoId, readNativeMessage } from "./nativePreview";

const APP = resolve(__dirname, "../../../public/vaho-app");

describe("la pieza real en la ficha", () => {
  it("enseña la suya, la de quien hace su papel o ninguna", () => {
    expect(nativeDemoId("button")).toBe("button");
    expect(nativeDemoId("calendar")).toBe("date-picker");
    expect(nativeDemoId("kbd")).toBeUndefined();
  });

  it("toda pieza construida tiene demo que enseñar", () => {
    expect(Object.entries(NATIVE_IMPLEMENTATIONS).filter(([, impl]) => !impl.demo).map(([id]) => id)).toEqual([]);
  });

  it("descarta los mensajes que no son de la app", () => {
    expect(readNativeMessage({ type: "vaho:alto", height: 300 })).toEqual({ type: "vaho:alto", height: 300, fullScreen: false });
    expect(readNativeMessage({ type: "vaho:alto", height: "300" })).toBeUndefined();
    expect(readNativeMessage({ type: "otra" })).toBeUndefined();
    expect(readNativeMessage("vaho:lista")).toBeUndefined();
  });

  it("mide lo que pide la pieza, con tope, y se abre entera para una hoja", () => {
    expect(frameHeight({ height: 300, fullScreen: false, open: false })).toBe(300);
    expect(frameHeight({ height: 20, fullScreen: false, open: false })).toBe(120);
    expect(frameHeight({ height: 4000, fullScreen: false, open: false })).toBe(560);
    expect(frameHeight({ height: 300, fullScreen: false, open: true })).toBe(640);
  });
});

// Se regenera con `npm run docs:export` en `apps/mobile`: una pieza nueva sin compilar no se vería.
describe("la app compilada para la doc", () => {
  it("está publicada y arranca con embed.js antes que la app", () => {
    const html = readFileSync(resolve(APP, "index.html"), "utf8");
    expect(html.indexOf("/vaho-app/embed.js")).toBeGreaterThan(0);
    expect(html.indexOf("/vaho-app/embed.js")).toBeLessThan(html.indexOf("/vaho-app/_expo/static/js/"));
    expect(existsSync(resolve(APP, "embed.js"))).toBe(true);
  });

  it("trae todas las piezas construidas", () => {
    const folder = resolve(APP, "_expo/static/js/web");
    const code = readdirSync(folder).filter((name) => name.endsWith(".js")).map((name) => readFileSync(resolve(folder, name), "utf8")).join("\n");
    const missing = Object.entries(NATIVE_IMPLEMENTATIONS).filter(([, impl]) => !code.includes(impl.sourcePath)).map(([id]) => id);
    expect(missing).toEqual([]);
  });
});
