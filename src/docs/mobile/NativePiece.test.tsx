import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { ThemeProvider } from "@/themes";

import { NativePiece } from "./NativePiece";

function say(frame: HTMLIFrameElement, data: unknown, origin = window.location.origin, source: Window | null = frame.contentWindow) {
  act(() => void window.dispatchEvent(new MessageEvent("message", { data, origin, source })));
}

it("abre la pieza de la app y toma el alto que pide, solo si el mensaje es suyo", () => {
  render(
    <ThemeProvider>
      <NativePiece id="card" name="Card" />
    </ThemeProvider>
  );
  const frame = screen.getByTitle<HTMLIFrameElement>("Card en la app");
  expect(frame).toHaveAttribute("src", "/vaho-app/index.html?pieza=card");
  say(frame, { type: "vaho:alto", height: 500 }, "https://otra.example");
  say(frame, { type: "vaho:alto", height: 500 }, window.location.origin, window);
  expect(frame.style.height).toBe("240px");
  say(frame, { type: "vaho:lista" });
  say(frame, { type: "vaho:alto", height: 300 });
  expect(frame.style.height).toBe("300px");
});

it("lo que se abre al tocar la pieza flota: su hueco no cambia de alto, y al cerrar vuelve", () => {
  render(
    <ThemeProvider>
      <NativePiece id="date-picker" name="DatePicker" />
    </ThemeProvider>
  );
  const frame = screen.getByTitle<HTMLIFrameElement>("DatePicker en la app");
  say(frame, { type: "vaho:lista" });
  say(frame, { type: "vaho:alto", height: 300 });
  frame.focus();
  say(frame, { type: "vaho:abierto", open: true, floating: true });
  expect(frame.style.position).toBe("fixed");
  expect(frame.parentElement?.style.height).toBe("300px");
  const post = vi.spyOn(frame.contentWindow as Window, "postMessage");
  fireEvent.pointerDown(document.body);
  expect(post).toHaveBeenCalledWith({ type: "vaho:cerrar" }, window.location.origin);
  say(frame, { type: "vaho:abierto", open: false, floating: false });
  expect(frame.style.position).toBe("");
  expect(frame.style.height).toBe("300px");
});

it("lo que nace abierto, sin que nadie lo toque, se queda en su sitio con el alto de un teléfono", () => {
  render(
    <ThemeProvider>
      <NativePiece id="modal" name="Modal" />
    </ThemeProvider>
  );
  const frame = screen.getByTitle<HTMLIFrameElement>("Modal en la app");
  say(frame, { type: "vaho:abierto", open: true });
  expect(frame.style.position).toBe("");
  expect(frame.style.height).toBe("640px");
});
