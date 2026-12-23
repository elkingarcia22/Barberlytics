import { describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { ThemeProvider } from "@/themes";
import { Vapor } from "./Vapor";
import { VAPOR_FRAGMENTS } from "./shaders";
import { BACKDROP_FRAGMENTS } from "./backdrops";

describe("Vapor", () => {
  test("es decorativo y dice su forma", () => {
    const { container } = render(
      <ThemeProvider>
        <Vapor shape="halo" />
      </ThemeProvider>
    );
    const vapor = container.querySelector('[data-slot="vapor"]');
    expect(vapor).toHaveAttribute("aria-hidden", "true");
    expect(vapor).toHaveAttribute("data-shape", "halo");
  });

  test("sin WebGL deja el gradiente del tema en su lugar", () => {
    const { container } = render(
      <ThemeProvider>
        <Vapor shape="side" />
      </ThemeProvider>
    );
    expect(container.querySelector("canvas")).toBeNull();
    expect(container.querySelector(".bg-brand-gradient")).not.toBeNull();
  });

  test("por defecto se dispersa en los bordes; `none` llena el contenedor", () => {
    const { container, rerender } = render(
      <ThemeProvider>
        <Vapor veil="soft" />
      </ThemeProvider>
    );
    const flatVeil = () => container.querySelector('[class*="bg-background/50"]');
    expect(flatVeil()).toBeNull();
    rerender(
      <ThemeProvider>
        <Vapor veil="soft" fade="none" />
      </ThemeProvider>
    );
    expect(flatVeil()).not.toBeNull();
  });

  test("cada forma tiene su shader; las de vapor llevan el núcleo del humo", () => {
    for (const fragment of Object.values(VAPOR_FRAGMENTS)) {
      expect(fragment).toContain("void main()");
      expect(fragment).toContain("finish(");
    }
    for (const fragment of Object.values(VAPOR_FRAGMENTS).filter((f) => !Object.values(BACKDROP_FRAGMENTS).includes(f as never))) {
      expect(fragment).toContain("float steam(");
    }
  });
});
