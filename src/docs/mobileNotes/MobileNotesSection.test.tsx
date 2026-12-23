import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FOUNDATION_NOTES } from "./index";
import { MobileNotesSection } from "./MobileNotesSection";

const side = (name: string) => within(screen.getByRole("group", { name: "Lado que se ve" })).getByRole("button", { name });

describe("MobileNotesSection", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("abre una nota a la vez y, al cambiar, pasa de la web a la app", () => {
    render(<MobileNotesSection notes={FOUNDATION_NOTES.spacing} />);
    const next = screen.getByRole("button", { name: /El alto de una fila/ });
    fireEvent.click(next);

    expect(next).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /El margen/ })).toHaveAttribute("aria-expanded", "false");
    expect(side("En la web")).toHaveAttribute("aria-pressed", "true");

    act(() => void vi.advanceTimersByTime(1500));
    expect(side("En la app")).toHaveAttribute("aria-pressed", "true");
  });

  it("elegir un lado lo deja al frente", () => {
    render(<MobileNotesSection notes={FOUNDATION_NOTES.spacing} />);
    fireEvent.click(screen.getByRole("button", { name: /En la web:\s*24 px/ }));
    act(() => void vi.advanceTimersByTime(3000));
    expect(side("En la web")).toHaveAttribute("aria-pressed", "true");
  });
});
