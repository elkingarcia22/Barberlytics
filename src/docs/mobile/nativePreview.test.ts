import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { frameHeight, knownSize, nativeDemoId, readNativeMessage, screenHeight } from "./nativePreview";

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

  it("mide todo lo que mide la pieza, para que nada se desplace por dentro", () => {
    expect(frameHeight(300)).toBe(300);
    expect(frameHeight(20)).toBe(48);
    expect(frameHeight(1200)).toBe(1200);
  });

  it("una pantalla mide un teléfono y crece con su contenido, hasta un tope", () => {
    expect(screenHeight(300)).toBe(640);
    expect(screenHeight(1159)).toBe(1159);
    expect(screenHeight(9000)).toBe(1600);
  });

  it("sabe cuánto mide cada pieza antes de cargarla", () => {
    const missing = Object.keys(NATIVE_IMPLEMENTATIONS).filter((id) => nativeDemoId(id) === id && !knownSize(id));
    expect(missing).toEqual([]);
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
