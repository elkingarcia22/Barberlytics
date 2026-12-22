import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { locatePartIn } from "./partLocator";

/** jsdom no dibuja: cada elemento mide lo que diga su `data-box`. */
const measured = function (this: Element) {
  const [x, y, width, height] = (this.getAttribute("data-box") ?? "0 0 0 0").split(" ").map(Number);
  return new DOMRect(x, y, width, height);
};

describe("locatePartIn", () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(measured);
    document.body.innerHTML = `
      <div data-box="0 0 300 80">
        <div data-box="10 10 200 20"><span data-box="10 10 90 20">Corte  clásico</span></div>
        <span data-box="10 40 60 20">45 min</span>
        <button aria-label="Más acciones" data-box="260 10 40 40"><svg data-box="270 20 20 20"></svg></button>
        <span data-box="0 0 0 0">Escondido</span>
      </div>`;
  });
  afterEach(() => vi.restoreAllMocks());

  it("encuentra el texto de más adentro y sube las cajas que se le pidan", () => {
    expect(locatePartIn(document, "Corte clásico")).toEqual({ x: 10, y: 10, width: 90, height: 20 });
    expect(locatePartIn(document, "Corte clásico ^2")).toEqual({ x: 0, y: 0, width: 300, height: 80 });
  });
  it("vale el nombre del lector y un selector", () => {
    expect(locatePartIn(document, "Más acciones")?.x).toBe(260);
    expect(locatePartIn(document, "css:svg")).toEqual({ x: 270, y: 20, width: 20, height: 20 });
  });
  it("con varios, la caja que los abarca; si falta uno o no se ve, nada", () => {
    expect(locatePartIn(document, ["Corte clásico", "45 min"])).toEqual({ x: 10, y: 10, width: 90, height: 50 });
    expect(locatePartIn(document, ["Corte clásico", "No está"])).toBeNull();
    expect(locatePartIn(document, "Escondido")).toBeNull();
  });
});
