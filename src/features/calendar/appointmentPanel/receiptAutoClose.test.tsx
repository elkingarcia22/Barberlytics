import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { renderWithProviders, screen } from "@/test/render";
import { ReceiptAutoClose } from "./ReceiptAutoClose";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const wait = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });

test("el recibo recién cobrado se cierra solo a los 30 segundos, una sola vez", () => {
  const onClose = vi.fn();
  renderWithProviders(<ReceiptAutoClose onClose={onClose} onKeep={() => {}} />);
  expect(screen.getByText("Se cierra en 30 s")).toBeInTheDocument();
  wait(12);
  expect(screen.getByText("Se cierra en 18 s")).toBeInTheDocument();
  wait(17);
  expect(onClose).not.toHaveBeenCalled();
  wait(5);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("«Dejar abierto» avisa, y al salir del recibo la cuenta se detiene", () => {
  const onClose = vi.fn();
  const onKeep = vi.fn();
  const { unmount } = renderWithProviders(<ReceiptAutoClose onClose={onClose} onKeep={onKeep} />);
  fireEvent.click(screen.getByRole("button", { name: "Dejar abierto" }));
  expect(onKeep).toHaveBeenCalledTimes(1);
  unmount();
  wait(60);
  expect(onClose).not.toHaveBeenCalled();
});
