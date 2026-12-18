import { describe, expect, test } from "vitest";
import { render } from "@testing-library/react";
import { BarberPiece, type BarberPieceKind } from "./BarberPiece";

const KINDS: BarberPieceKind[] = ["clipper", "scissors", "comb", "razor", "brush", "chair", "spray", "dryer", "mirror", "towel", "lotion"];

describe("BarberPiece", () => {
  test.each(KINDS)("pinta %s como decorado y al tamaño pedido", (kind) => {
    const { container } = render(<BarberPiece kind={kind} size={88} />);
    const piece = container.querySelector('[data-slot="barber-piece"]') as HTMLElement;
    expect(piece).toHaveAttribute("aria-hidden", "true");
    expect(piece.style.width).toBe("88px");
    expect((piece.firstElementChild as HTMLElement).style.transform).toBe("scale(0.5)");
    expect(piece.querySelector("svg")).not.toBeNull();
  });

  test("con animated={false} la máquina deja de zumbar", () => {
    const { container, rerender } = render(<BarberPiece kind="clipper" />);
    expect(container.querySelector(".piece-buzz")).not.toBeNull();
    rerender(<BarberPiece kind="clipper" animated={false} />);
    expect(container.querySelector(".piece-buzz")).toBeNull();
  });
});
