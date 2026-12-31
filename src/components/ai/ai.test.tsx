import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AIInsightCard, AIPanel } from "@/components/ai";

describe("AIInsightCard", () => {
  test("cuenta el hallazgo y lleva a su acción", async () => {
    const onAction = vi.fn();
    render(<AIInsightCard type="risk" title="Los martes quedan vacíos" confidence="high" evidence="8 de 12 huecos" impact="$320.000 menos" actionLabel="Crear promoción" onAction={onAction} />);
    for (const text of ["Riesgo detectado", "Los martes quedan vacíos", "Confiabilidad alta", "8 de 12 huecos", "$320.000 menos"]) expect(screen.getByText(text)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Crear promoción" }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  test("sin confianza, evidencia ni acción no deja rótulos vacíos", () => {
    render(<AIInsightCard title="Todo en orden" />);
    expect(screen.queryByText(/Confiabilidad/)).toBeNull();
    expect(screen.queryByText("Evidencia")).toBeNull();
    expect(screen.queryByText("Impacto")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("AIPanel", () => {
  test("enseña una sola cosa: la espera, el vacío o el contenido", () => {
    const { rerender } = render(<AIPanel loading empty>Hallazgo</AIPanel>);
    expect(screen.getByText("Buscando hallazgos…")).toBeInTheDocument();
    expect(screen.queryByText("Sin insights disponibles")).toBeNull();
    expect(screen.queryByText("Hallazgo")).toBeNull();
    rerender(<AIPanel empty>Hallazgo</AIPanel>);
    expect(screen.getByText("Sin insights disponibles")).toBeInTheDocument();
    rerender(<AIPanel empty emptyState={<p>Aún sin ventas</p>}>Hallazgo</AIPanel>);
    expect(screen.getByText("Aún sin ventas")).toBeInTheDocument();
    rerender(<AIPanel title="Hoy" footer="Actualizado a las 10">Hallazgo</AIPanel>);
    expect(screen.getByText("Hallazgo")).toBeInTheDocument();
    expect(screen.getByText("Actualizado a las 10")).toBeInTheDocument();
  });
});
