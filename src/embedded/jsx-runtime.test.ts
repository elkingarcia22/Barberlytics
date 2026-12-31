import * as React from "react";
import { describe, expect, test, vi } from "vitest";

vi.mock("./classNames", () => ({ CLASS_NAMES: new Set(["p-4", "bg-primary", "hover:bg-primary/90"]) }));

const { scopeClasses, unscopeClasses, markClasses } = await import("./classScope");
const { jsx } = await import("./jsx-runtime");
const classOf = (element: React.ReactElement) => (element.props as { className?: string }).className;

describe("clases del build integrado", () => {
  test("solo cambia las de Vaho; las de la app quedan como vienen", () => {
    expect(scopeClasses("p-4 btn-inline hover:bg-primary/90")).toBe("vh-p-4 btn-inline vh-hover:bg-primary/90");
  });

  test("aplicarlo dos veces da lo mismo, y se puede deshacer", () => {
    const once = markClasses("p-4 bg-primary");
    expect(once).toBe("vaho vh-p-4 vh-bg-primary");
    expect(markClasses(once)).toBe(once);
    expect(unscopeClasses("vh-p-4 btn")).toBe("p-4 btn");
  });
});

describe("el JSX del build integrado", () => {
  test("marca los elementos, con clases o sin ellas", () => {
    expect(classOf(jsx("div", { className: "p-4" }))).toBe("vaho vh-p-4");
    expect(classOf(jsx("span", {}))).toBe("vaho");
  });

  test("marca las primitivas `forwardRef`, y a un componente propio le deja las clases sin tocar", () => {
    const Primitive = React.forwardRef<HTMLDivElement, { className?: string }>(() => null);
    const Own = () => null;
    expect(classOf(jsx(Primitive, { className: "p-4" }))).toBe("vaho vh-p-4");
    expect(classOf(jsx(Primitive, {}))).toBeUndefined();
    expect(classOf(jsx(Own, { className: "p-4" }))).toBe("p-4");
  });

  test("traduce los mapas `classNames` y no toca a los hijos que trae la app", () => {
    const child = React.createElement("div", { className: "p-4" });
    const element = jsx("div", { classNames: { day: "p-4 mio" }, children: child });
    expect((element.props as { classNames: object }).classNames).toEqual({ day: "vh-p-4 mio" });
    expect(classOf((element.props as { children: React.ReactElement }).children)).toBe("p-4");
  });
});
