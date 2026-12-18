import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";

/**
 * Regresión: el mapa de estados pedía variantes de `Badge` que no existían
 * (`positive`, `warning`, `negative`, `info`) y un `any` lo ocultaba, así que
 * cada chip salía sin fondo ni color: texto pelado en medio de una tabla.
 */
describe("StatusBadge", () => {
  test.each([
    ["active", "text-success-text"],
    ["pending", "text-warning-text"],
    ["error", "text-destructive-text"],
    ["info", "text-info-text"],
  ] as const)("%s se pinta con su tono", (status, expected) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(/./).className).toContain(expected);
  });

  test("usa la etiqueta que se le pase y su etiqueta por defecto si no", () => {
    const { rerender } = render(<StatusBadge status="active" />);
    expect(screen.getByText("Activo")).toBeTruthy();
    rerender(<StatusBadge status="active" label="En curso" />);
    expect(screen.getByText("En curso")).toBeTruthy();
  });
})

describe("StatusBadge con vocabulario propio", () => {
  const VOCABULARY = { open: "warning", done: { variant: "positive", label: "Hecho", hint: "Ya volvió" } } as const;

  test("usa el color y el nombre del módulo, y el label que se pase gana", () => {
    const { rerender } = render(<StatusBadge vocabulary={VOCABULARY} status="done" />);
    expect(screen.getByText("Hecho")).toBeInTheDocument();
    rerender(<StatusBadge vocabulary={VOCABULARY} status="open" label="Abierta" truncate />);
    expect(screen.getByText("Abierta")).toHaveClass("truncate");
  });

  test("con explicación se puede enfocar para leerla", () => {
    render(<StatusBadge vocabulary={VOCABULARY} status="done" />);
    expect(screen.getByText("Hecho").closest("[tabindex='0']")).not.toBeNull();
  });
});
