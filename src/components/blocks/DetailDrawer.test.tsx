import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DetailDrawer, type DetailTab } from "./DetailDrawer";

const TABS: readonly DetailTab[] = [
  { id: "late", label: "Van tarde", count: 2, body: <p>Andrés y Carlos</p> },
  { id: "lost", label: "Perdidos", count: 1, body: <p>Julián</p> },
  { id: "none", label: "Sin nadie", count: 0, body: <p>Vacío</p> },
];

describe("DetailDrawer", () => {
  test("repite la cifra, lista por pestañas y esconde las vacías", async () => {
    render(<DetailDrawer open onClose={vi.fn()} title="Se alejan" hero={{ eyebrow: "Se alejan", value: "27 clientes", stats: [{ label: "Al año", value: "US$ 12.809" }] }} tabs={TABS} />);
    expect(screen.getByText("27 clientes")).toBeInTheDocument();
    expect(screen.getByText("Andrés y Carlos")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Sin nadie/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: /Perdidos/ }));
    expect(screen.getByText("Julián")).toBeInTheDocument();
  });

  test("el pie lleva a un solo sitio, y en una subpágina no sale", () => {
    const onSelect = vi.fn();
    const props = { open: true, onClose: vi.fn(), title: "Se alejan", destination: { label: "Ver en Seguimiento", onSelect } };
    const { rerender } = render(<DetailDrawer {...props} />);
    screen.getByRole("button", { name: /Ver en Seguimiento/ }).click();
    expect(onSelect).toHaveBeenCalledOnce();
    rerender(<DetailDrawer {...props} subpage={{ title: "Andrés", onBack: vi.fn(), content: <p>Su ficha</p> }} />);
    expect(screen.getByText("Su ficha")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ver en Seguimiento/ })).not.toBeInTheDocument();
  });

  test("los otros destinos van en el menú, no como más botones", async () => {
    const onPortfolio = vi.fn();
    render(<DetailDrawer open onClose={vi.fn()} title="Mateo" destination={{ label: "Ver en Seguimiento", onSelect: vi.fn() }} moreDestinations={[{ label: "Ver su cartera", onSelect: onPortfolio }]} />);
    expect(screen.queryByText("Ver su cartera")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Más acciones" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Ver su cartera" }));
    expect(onPortfolio).toHaveBeenCalledOnce();
  });

  test("sin nadie en ninguna pestaña lo dice", () => {
    render(<DetailDrawer open onClose={vi.fn()} title="Se alejan" tabs={[TABS[2]!]} empty="Nadie por ahora" />);
    expect(screen.getByText("Nadie por ahora")).toBeInTheDocument();
  });
});
