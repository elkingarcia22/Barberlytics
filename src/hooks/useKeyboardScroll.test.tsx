import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useKeyboardScroll } from "./useKeyboardScroll";

function Zone({ children }: { children: React.ReactNode }) {
  return <div ref={useKeyboardScroll()} data-testid="zone">{children}</div>;
}

const contentHeight = (height: number) => vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(height);

afterEach(() => vi.restoreAllMocks());

test("una zona que se desborda sin nada enfocable entra en el orden de Tab", () => {
  contentHeight(500);
  render(<Zone><p>Texto largo</p></Zone>);
  expect(screen.getByTestId("zone")).toHaveAttribute("tabindex", "0");
});

test("si ya hay un botón dentro, no suma otra parada", () => {
  contentHeight(500);
  render(<Zone><button type="button">Ver</button></Zone>);
  expect(screen.getByTestId("zone")).not.toHaveAttribute("tabindex");
});

test("si todo cabe, tampoco", () => {
  render(<Zone><p>Texto</p></Zone>);
  expect(screen.getByTestId("zone")).not.toHaveAttribute("tabindex");
});

test("lo que está dentro de una zona inerte no cuenta como parada", () => {
  contentHeight(500);
  render(<Zone><div inert><button type="button">Ver</button></div></Zone>);
  expect(screen.getByTestId("zone")).toHaveAttribute("tabindex", "0");
});
