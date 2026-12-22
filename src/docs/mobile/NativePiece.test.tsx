import { act, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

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
  say(frame, { type: "vaho:abierto", open: true });
  expect(frame.style.height).toBe("640px");
});
