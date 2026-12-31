import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Tree } from "@/components/data-display/Tree";
import { ThemaMobileTabBar } from "@/components/navigation/ThemaMobileTabBar";
import { PaginationNext } from "@/components/ui/pagination";

test("la barra móvil dice la cuenta de su destino, no solo el nombre", () => {
  render(<ThemaMobileTabBar items={[{ id: "a", label: "Avisos", icon: "calendar", badge: { count: 3 } }, { id: "b", label: "Clientes", icon: "calendar" }]} />);
  expect(screen.getByRole("button", { name: "Avisos, 3" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Clientes" })).toBeVisible();
});

test("un nodo del árbol se llama por su nombre y describe su cuenta", () => {
  render(<Tree aria-label="Equipo" nodes={[{ id: "m", label: "Mateo", count: 8 }]} />);
  expect(screen.getByRole("treeitem", { name: "Mateo" })).toHaveAccessibleDescription("8");
});

test("la paginación se anuncia con el texto que se ve", () => {
  render(<PaginationNext href="#" text="Más recientes" />);
  expect(screen.getByRole("link", { name: "Más recientes" })).toBeInTheDocument();
});
