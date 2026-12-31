import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AIButton, AILoader, AiAnalyzingState, AiGeneratedBadge, Chip, SaveIndicator } from "@/components/ai-interaction";
import { TooltipProvider } from "@/components/ui/tooltip";

describe("AIButton", () => {
  test("se pulsa y, mientras genera, avisa y no admite otro clic", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<AIButton label="Escribir con Clipper" onClick={onClick} helperText="Usa tus datos" />);
    const button = screen.getByRole("button", { name: "Escribir con Clipper" });
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByText("Usa tus datos")).toBeInTheDocument();

    rerender(<AIButton onClick={onClick} loading />);
    expect(button).toHaveTextContent("Generando…");
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("Chip", () => {
  test("sin acción es texto; con acción dice si está elegido", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Chip label="Corte" count={3} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("3")).toBeInTheDocument();
    rerender(<Chip label="Corte" onClick={onClick} selected />);
    const chip = screen.getByRole("button", { name: "Corte" });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(chip);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test("elegir y quitar son dos botones, uno al lado del otro", async () => {
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(<Chip label="Barba" onClick={onClick} removable onRemove={onRemove} />);
    const [pick, remove] = screen.getAllByRole("button");
    expect(pick).not.toContainElement(remove);
    await userEvent.click(remove);
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.click(pick);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test("deshabilitado no se elige ni se quita, tampoco con teclado", async () => {
    const onRemove = vi.fn();
    render(<Chip label="Cejas" disabled removable onClick={vi.fn()} onRemove={onRemove} />);
    expect(screen.getByRole("button")).toBeDisabled();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(onRemove).not.toHaveBeenCalled();
  });
});

describe("lo que dice mientras trabaja", () => {
  test.each([
    ["saving", "Guardando…"],
    ["saved", "Guardado"],
    ["error", "Error al guardar"],
    ["offline", "Sin conexión"],
  ] as const)("SaveIndicator %s se anuncia, también en compacto", (status, text) => {
    const { rerender } = render(<SaveIndicator status={status} timestamp="10:32" />);
    expect(screen.getByRole("status")).toHaveTextContent(text);
    // La hora solo tiene sentido cuando ya se guardó.
    expect(screen.queryByText("10:32") !== null).toBe(status === "saved");
    rerender(<SaveIndicator status={status} compact />);
    expect(screen.getByRole("status")).toHaveTextContent(text);
  });

  test.each(["block", "inline", "card"] as const)("AILoader %s dice en qué va", (variant) => {
    render(<AILoader variant={variant} status="analyzing" />);
    expect(screen.getByRole("status")).toHaveTextContent("Revisando los datos…");
  });

  test("el avance nunca pasa de 0 a 100, y sin él no se inventa", () => {
    const { rerender } = render(<AILoader variant="card" progress={140} />);
    expect(screen.getByText("100%")).toBeInTheDocument();
    rerender(<AiAnalyzingState title="Leyendo la lista" progress={-5} detail="Clientes" />);
    expect(screen.getByText("0%")).toBeInTheDocument();
    rerender(<AiAnalyzingState title="Leyendo la lista" />);
    expect(screen.queryByText(/%/)).toBeNull();
    rerender(<AiAnalyzingState title="Rehaciendo" variant="inline" />);
    expect(screen.getByRole("status")).toHaveTextContent("Rehaciendo");
  });

  test("AiGeneratedBadge dice de dónde salió el contenido", () => {
    render(
      <TooltipProvider>
        <AiGeneratedBadge />
      </TooltipProvider>,
    );
    expect(screen.getByText("Generado por Clipper")).toBeInTheDocument();
  });
});
