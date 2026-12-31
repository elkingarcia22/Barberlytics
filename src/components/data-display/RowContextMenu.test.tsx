import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { RowContextMenu } from "./RowContextMenu";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("RowContextMenu", () => {
  test("el clic derecho abre las acciones de la fila y elegir una la ejecuta", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <RowContextMenu
        rowLabel="Plan 2026"
        onOpenChange={onOpenChange}
        actions={[
          { id: "edit", label: "Editar", onSelect: onEdit },
          { id: "delete", label: "Eliminar", tone: "danger" },
          { id: "archive", label: "Archivar", blockedReason: "Ya está archivado" },
        ]}
      >
        <div>Fila</div>
      </RowContextMenu>
    );
    fireEvent.contextMenu(screen.getByText("Fila"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(await screen.findByText("Plan 2026")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Archivar" })).toHaveAttribute("data-disabled");
    // Lo destructivo va al final, después de lo demás.
    const items = screen.getAllByRole("menuitem").map((item) => item.textContent);
    expect(items[items.length - 1]).toBe("Eliminar");
    await user.click(screen.getByRole("menuitem", { name: "Editar" }));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  test("sin acciones no envuelve nada", () => {
    render(
      <RowContextMenu actions={[]}>
        <div>Fila</div>
      </RowContextMenu>
    );
    fireEvent.contextMenu(screen.getByText("Fila"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("en el teléfono, dejar el dedo quieto abre la hoja; deslizar no", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined, addListener: () => undefined, removeListener: () => undefined }));
    vi.useFakeTimers();
    render(
      <RowContextMenu rowLabel="Plan 2026" actions={[{ id: "edit", label: "Editar" }]}>
        <div>Fila</div>
      </RowContextMenu>
    );
    const row = screen.getByText("Fila");
    const touch = (y: number) => ({ touches: [{ clientX: 10, clientY: y }] });
    fireEvent.touchStart(row, touch(10));
    fireEvent.touchMove(row, touch(60));
    act(() => void vi.advanceTimersByTime(600));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.touchStart(row, touch(10));
    act(() => void vi.advanceTimersByTime(600));
    expect(screen.getByRole("dialog", { name: "Plan 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Editar" })).toBeInTheDocument();
  });
});
