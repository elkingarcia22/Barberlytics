import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { InlineList } from "./InlineList";
import { PanelField } from "./PanelField";

const LIST = <InlineList title="¿Con quién?" description="Los de la sucursal." note="Avisa al nuevo." onClose={vi.fn()}>Mateo</InlineList>;

describe("InlineList", () => {
  test("suelta trae su título y su cierre", () => {
    render(LIST);
    expect(screen.getByRole("heading", { name: "¿Con quién?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeInTheDocument();
  });

  test("dentro de un campo no repite cabecera, y conserva su nombre, su ayuda y su nota", async () => {
    const onOpen = vi.fn();
    render(<PanelField eyebrow="Barbero" value="Mateo" open onOpen={onOpen}>{LIST}</PanelField>);
    expect(screen.getByRole("region", { name: "¿Con quién?" })).toHaveAccessibleDescription("Los de la sucursal.");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByText("Avisa al nuevo.")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: /Barbero/, expanded: true }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  test("cerrado o con candado, el campo no enseña la lista", () => {
    const { rerender } = render(<PanelField eyebrow="Barbero" value="Mateo" onOpen={vi.fn()}>{LIST}</PanelField>);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    rerender(<PanelField eyebrow="Barbero" value="Mateo" open locked onOpen={vi.fn()}>{LIST}</PanelField>);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
