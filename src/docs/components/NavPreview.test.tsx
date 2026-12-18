import { act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { NavPreview } from "./NavPreview";

const preview = () => document.querySelector('[data-slot="hover-card-content"]');
/** La fila del menú: la vista previa repite el nombre, así que no se busca por texto. */
const row = (id: string) => document.querySelector(`[data-nav-id="${id}"]`)!;
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function setup() {
  renderWithProviders(
    <>
      <button data-nav-id="component:button">Button</button>
      <button data-nav-id="component:badge">Badge</button>
      <button data-nav-id="foundation:colors">Colores</button>
      <NavPreview />
    </>
  );
}

describe("NavPreview", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test("enseña la pieza al quedarse sobre un componente y cambia al pasar a otro", () => {
    setup();
    fireEvent.pointerOver(row("component:button"));
    expect(preview()).toBeNull();
    wait(600);
    expect(preview()).toHaveTextContent("Button");
    fireEvent.pointerOver(row("component:badge"));
    wait(200);
    expect(preview()).toHaveTextContent("Badge");
  });

  test("no sale con lo que no es un componente ni al pasar de largo", () => {
    setup();
    fireEvent.pointerOver(row("foundation:colors"));
    wait(600);
    expect(preview()).toBeNull();
    fireEvent.pointerOver(row("component:button"));
    wait(300);
    fireEvent.pointerOver(document.body);
    wait(600);
    expect(preview()).toBeNull();
  });

  test("se cierra al salir del menú y al hacer clic", () => {
    setup();
    fireEvent.pointerOver(row("component:button"));
    wait(600);
    fireEvent.pointerOver(document.body);
    wait(600);
    expect(preview()).toBeNull();
    fireEvent.pointerOver(row("component:badge"));
    wait(600);
    fireEvent.pointerDown(row("component:badge"));
    expect(preview()).toBeNull();
  });
});
