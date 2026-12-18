import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { LogoGrowth } from "./LogoGrowth";
import { LogoMotion } from "./LogoMotion";

describe("LogoMotion", () => {
  test("es decorativo sin nombre y una imagen con él", () => {
    const { container, rerender } = render(<LogoMotion kind="loader" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    rerender(<LogoMotion kind="loader" label="Cargando Barberlytics" />);
    expect(screen.getByRole("img", { name: "Cargando Barberlytics" })).toBeInTheDocument();
  });
});

describe("LogoGrowth", () => {
  test("se lleva a mano con progress y no pasa de sus extremos", () => {
    const { rerender } = render(<LogoGrowth progress={0.4} />);
    const stage = screen.getByRole("img", { name: "Barberlytics" });
    expect(stage).toHaveAttribute("data-progress", "0.40");
    rerender(<LogoGrowth progress={3} />);
    expect(stage).toHaveAttribute("data-progress", "1.00");
  });
});
