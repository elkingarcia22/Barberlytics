import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { DistributionBar } from "./DistributionBar";

// jsdom no entiende `color-mix`: con colores simples se puede comparar la barra con su leyenda.
vi.mock("./theme", () => ({ goldCss: (index: number) => ["red", "blue"][index] }));

describe("DistributionBar", () => {
  test("un tramo en cero no corre los colores: la barra y la leyenda usan el mismo", () => {
    const { container } = render(<DistributionBar segments={[{ id: "a", label: "A", value: 0 }, { id: "b", label: "B", value: 3 }]} />);
    const bar = screen.getByRole("img", { name: "A: 0, B: 3" });
    const dots = container.querySelectorAll<HTMLElement>("li > span[aria-hidden]");
    expect(bar.children).toHaveLength(1);
    expect((bar.children[0] as HTMLElement).style.backgroundColor).toBe("blue");
    expect(dots[1].style.backgroundColor).toBe("blue");
  });
});
