import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { StatusBadge } from "@/components/data-display/StatusBadge";

const touch = (node: Element) => {
  fireEvent.pointerDown(node, { pointerType: "touch" });
  fireEvent.click(node);
};
const trigger = () => screen.getByText("Vencida").closest("[tabindex]")!;

test("con el dedo, un toque abre el globo", () => {
  render(<StatusBadge status="error" label="Vencida" hint="Lleva 12 días sin pagar" />);
  expect(screen.queryByText("Lleva 12 días sin pagar")).toBeNull();
  touch(trigger());
  expect(screen.getAllByText("Lleva 12 días sin pagar").length).toBeGreaterThan(0);
});

test("dentro de una fila que se toca, manda la fila", () => {
  const open = vi.fn();
  render(
    <div role="button" tabIndex={0} onClick={open}>
      <StatusBadge status="error" label="Vencida" hint="Lleva 12 días sin pagar" />
    </div>,
  );
  touch(trigger());
  expect(open).toHaveBeenCalledOnce();
  expect(screen.queryByText("Lleva 12 días sin pagar")).toBeNull();
});
