import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { SkeletonChartArea, SkeletonFor, SkeletonTableRows, type SkeletonPreset } from "./Skeletons";

const PRESETS: readonly SkeletonPreset[] = ["text", "metrics", "chart", "chart-line", "chart-donut", "table", "list", "cards", "form", "panel", "detail", "page", "page-list"];

describe("Skeletons", () => {
  test.each(PRESETS)("el preset %s se anuncia una vez y pinta bloques", (preset) => {
    // Arrange · Act
    const { container } = render(<SkeletonFor preset={preset} label="Cargando clientes" />);

    // Assert
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando clientes");
    expect(container.querySelectorAll('[data-slot="skeleton"], .skeleton').length).toBeGreaterThan(0);
  });

  test("las filas de tabla siguen el número de filas y columnas pedido", () => {
    // Arrange · Act
    const { container } = render(<SkeletonTableRows rows={3} columns={4} head={false} avatar={false} />);

    // Assert
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(12);
  });

  test("la gráfica de barras pinta una barra por columna y la dona un anillo", () => {
    // Arrange · Act
    const bars = render(<SkeletonChartArea shape="bar" />);
    const donut = render(<SkeletonChartArea shape="donut" />);

    // Assert
    expect(bars.container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(12);
    expect(donut.container.querySelector(".rounded-full.aspect-square")).not.toBeNull();
  });

  test("los bloques no se anuncian a los lectores de pantalla", () => {
    // Arrange · Act
    const { container } = render(<SkeletonTableRows rows={1} columns={2} />);

    // Assert
    container.querySelectorAll('[data-slot="skeleton"]').forEach((block) => expect(block).toHaveAttribute("aria-hidden"));
  });
});
