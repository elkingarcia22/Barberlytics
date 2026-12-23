import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GestureGallery } from "./GestureGallery";
import { GESTURES } from "./gesturesData";
import { GESTURE_SCENES } from "./scenes";

const surface = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-gesture-surface]")!;
const at = (x: number, y: number) => ({ pointerId: 1, button: 0, clientX: x, clientY: y });
const pick = (name: string) => fireEvent.click(within(screen.getByRole("group", { name: "Gestos" })).getByRole("button", { name }));

/** jsdom no lo trae; aquí nada entra en pantalla, así que la muestra no arranca sola. */
class SilentObserver {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
}

describe("GestureGallery", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", SilentObserver);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("cada gesto tiene su escena y dice qué probar", () => {
    const { container } = render(<GestureGallery />);
    for (const gesture of GESTURES) {
      expect(GESTURE_SCENES[gesture.id]).toBeDefined();
      pick(gesture.name);
      expect(surface(container), gesture.id).toBeInTheDocument();
      expect(screen.getByText(gesture.tryIt)).toBeInTheDocument();
    }
  });

  it("al tocar la pieza se detiene la muestra y se puede volver a ver", () => {
    const { container } = render(<GestureGallery />);
    expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();
    fireEvent.pointerDown(surface(container), at(0, 0));
    fireEvent.pointerUp(surface(container), at(0, 0));
    fireEvent.click(screen.getByRole("button", { name: "Ver cómo se hace" }));
    expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();
  });

  it("la fila se ejecuta desde el 55 % y antes solo queda abierta", () => {
    const { container } = render(<GestureGallery />);
    fireEvent.pointerDown(surface(container), at(300, 0));
    fireEvent.pointerMove(surface(container), at(240, 0));
    expect(screen.getByText("60 pt. Suelta y queda abierta.")).toBeInTheDocument();
    fireEvent.pointerMove(surface(container), at(135, 0));
    expect(screen.getByText("165 pt. Suelta y se ejecuta.")).toBeInTheDocument();
    fireEvent.pointerUp(surface(container), at(135, 0));
    expect(screen.getByText("Hecho: se abrió el mensaje.")).toBeInTheDocument();
  });

  it("el menú espera 350 ms y se cancela si el dedo se mueve", () => {
    const { container } = render(<GestureGallery />);
    pick("Mantener");
    fireEvent.pointerDown(surface(container), at(0, 0));
    fireEvent.pointerMove(surface(container), at(20, 0));
    act(() => void vi.advanceTimersByTime(400));
    expect(screen.queryByText("Escribir")).not.toBeInTheDocument();
    fireEvent.pointerUp(surface(container), at(20, 0));
    fireEvent.pointerDown(surface(container), at(0, 0));
    act(() => void vi.advanceTimersByTime(349));
    expect(screen.queryByText("Escribir")).not.toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.getByText("Escribir")).toBeInTheDocument();
  });

  it("repite a los 400 ms, cada 90 ms, y se detiene al soltar", () => {
    const { container } = render(<GestureGallery />);
    pick("Mantener para repetir");
    fireEvent.pointerDown(surface(container), at(100, 0));
    expect(screen.getByText("13")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(400 + 90 * 3));
    expect(screen.getByText("16")).toBeInTheDocument();
    fireEvent.pointerUp(surface(container), at(100, 0));
    act(() => void vi.advanceTimersByTime(500));
    expect(screen.getByText("16")).toBeInTheDocument();
  });
});
