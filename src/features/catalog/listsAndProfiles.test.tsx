import * as React from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { AccessProvider, buildAccess } from "@/features/access";
import { ProductFormDrawer } from "@/features/products/ProductFormDrawer";
import { ProductProfilePage } from "@/features/products/ProductProfilePage";
import { ProductsPage } from "@/features/products/ProductsPage";
import { ServiceProfilePage } from "@/features/services/ServiceProfilePage";
import { ServiceStatusConfirm } from "@/features/services/ServiceStatusConfirm";
import { ServicesPage } from "@/features/services/ServicesPage";
import type { TeamRole } from "@/features/team/types";
import { db } from "@/mocks/db";
import { StillIntersectionObserver } from "@/test/compactViewport";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { nextCatalogSort, sortCatalog } from "./catalogSort";

vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div data-testid="echart" /> }));
/* jsdom no reduce imágenes: la foto preparada sale del nombre del archivo. */
vi.mock("@/features/booking/flow/referencePhoto", () => ({
  prepareReferencePhoto: async (file: File) => {
    if (!file.type.startsWith("image/")) throw new Error("not_image");
    return `https://fotos.test/${file.name}`;
  },
}));

vi.stubGlobal("IntersectionObserver", StillIntersectionObserver);

const TOKEN = "mock-acc_admin-test";
const photo = (name: string) => new File(["x"], name, { type: "image/png" });

function renderApp(route: string, role: TeamRole = "owner") {
  return renderWithProviders(
    <AccessProvider value={buildAccess({ role })}>
      <Routes>
        <Route path="/servicios" element={<ServicesPage />} />
        <Route path="/servicios/:id" element={<ServiceProfilePage />} />
        <Route path="/productos" element={<ProductsPage />} />
        <Route path="/productos/:id" element={<ProductProfilePage />} />
        <Route path="/usuarios/nuevo" element={<p>Alta de barbero</p>} />
      </Routes>
    </AccessProvider>,
    { route, token: TOKEN }
  );
}

beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
});

describe("orden por columna", () => {
  const rows = [
    { name: "Barba", cost: 5 },
    { name: "álamo", cost: null },
    { name: "Corte", cost: 9 },
  ];
  const values = { name: (row: (typeof rows)[number]) => row.name, cost: (row: (typeof rows)[number]) => row.cost };

  test("sin columna elegida la lista queda como llega", () => {
    expect(sortCatalog(rows, null, values)).toBe(rows);
  });

  test("lo que no tiene dato queda al final en las dos direcciones, y las tildes no cuentan", () => {
    const names = (key: string, dir: "asc" | "desc") => sortCatalog(rows, { key, dir }, values).map((row) => row.name);
    expect(names("cost", "asc")).toEqual(["Barba", "Corte", "álamo"]);
    expect(names("cost", "desc")).toEqual(["Corte", "Barba", "álamo"]);
    expect(names("name", "asc")).toEqual(["álamo", "Barba", "Corte"]);
  });

  test("la misma columna invierte y otra arranca en su dirección natural", () => {
    expect(nextCatalogSort(null, "price", true)).toEqual({ key: "price", dir: "desc" });
    expect(nextCatalogSort({ key: "price", dir: "desc" }, "price", true)).toEqual({ key: "price", dir: "asc" });
    expect(nextCatalogSort({ key: "price", dir: "desc" }, "name", false)).toEqual({ key: "name", dir: "asc" });
  });

  test.each([
    ["/servicios", "Precio", () => Math.max(...db.services.items.map((item) => item.price)), () => db.services.items],
    ["/productos", "Precio de venta", () => Math.max(...db.products.items.map((item) => item.price)), () => db.products.items],
  ] as const)("en %s tocar «%s» pone el más caro primero", async (route, column, top, items) => {
    const user = userEvent.setup();
    renderApp(route);
    const table = await screen.findByRole("table");
    await user.click(within(table).getByRole("button", { name: column }));
    const first = within(table).getAllByRole("row")[1];
    const names = items().filter((item) => item.price === top()).map((item) => item.name);
    expect(names.some((name) => first.textContent?.includes(name))).toBe(true);
  });
});

describe("cambiar el estado de un servicio", () => {
  test("pregunta antes, y solo cambia al confirmar", async () => {
    const user = userEvent.setup();
    const isActive = () => db.services.items.find((item) => item.id === "svc_cejas")?.activeBranchIds.includes("ma");
    function Host() {
      const [open, setOpen] = React.useState(true);
      return (
        <>
          <button onClick={() => setOpen(true)}>abrir</button>
          <ServiceStatusConfirm change={open ? CHANGE : null} branchId="ma" onClose={() => setOpen(false)} />
        </>
      );
    }
    const CHANGE = { services: [{ id: "svc_cejas", name: "Cejas" }], active: false };
    renderWithProviders(<Host />, { route: "/", token: TOKEN });
    const dialog = await screen.findByRole("alertdialog", { name: "¿Desactivar «Cejas»?" });
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(isActive()).toBe(true);
    await user.click(await screen.findByRole("button", { name: "abrir" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Desactivar" }));
    await waitFor(() => expect(isActive()).toBe(false));
  });
});

describe("equipo de un servicio sin barberos", () => {
  beforeEach(() => {
    db.team = { ...db.team, members: db.team.members.filter((member) => !member.role.startsWith("barbero") && !member.isAlsoBarber) };
  });

  test("ofrece crear uno por comisión o por renta", async () => {
    const user = userEvent.setup();
    renderApp("/servicios/svc_corte?pestana=equipo");
    expect(await screen.findByRole("button", { name: "Crear por renta" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Crear por comisión" }));
    expect(await screen.findByText("Alta de barbero")).toBeInTheDocument();
  });

  test("quien no crea personas solo ve el mensaje", async () => {
    renderApp("/servicios/svc_corte?pestana=equipo", "recepcion");
    expect(await screen.findByText("No hay barberos en esta sucursal")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Crear por/ })).not.toBeInTheDocument();
  });
});

describe("formulario y ficha de producto", () => {
  const openForm = () => {
    db.sessions.set(TOKEN, "acc_admin");
    const product = db.products.items.find((item) => item.id === "prd_cera");
    if (!product) throw new Error("falta la cera");
    renderWithProviders(<ProductFormDrawer open onOpenChange={() => undefined} product={{ ...product, taxRate: null, active: true }} categories={db.products.categories} branchId="ma" />, { route: "/", token: TOKEN });
  };

  test("agrega hasta cinco fotos, avisa si sobran, y se quitan una por una", async () => {
    const user = userEvent.setup();
    openForm();
    const field = await screen.findByTestId("product-form-gallery");
    await user.upload(within(field).getByLabelText("Agregar fotos", { selector: "input" }), ["1", "2", "3", "4", "5", "6"].map(photo));
    expect(await screen.findByText("Caben 5 fotos. Agregamos las primeras.")).toBeInTheDocument();
    expect(within(field).getAllByRole("listitem")).toHaveLength(5);
    expect(within(field).queryByRole("button", { name: "Agregar fotos" })).not.toBeInTheDocument();
    await user.click(within(field).getByRole("button", { name: "Quitar la foto 1" }));
    await user.click(screen.getByTestId("product-form-submit"));
    await waitFor(() => expect(db.products.items.find((item) => item.id === "prd_cera")?.gallery).toEqual(["2", "3", "4", "5"].map((name) => `https://fotos.test/${name}`)));
  });

  test("la marca se elige de las que hay, se crea al escribirla o se quita", async () => {
    const user = userEvent.setup();
    openForm();
    await user.click(await screen.findByRole("combobox", { name: "Marca" }));
    await user.click(await screen.findByRole("option", { name: "Tec Italy" }));
    expect(screen.getByRole("combobox", { name: "Marca" })).toHaveTextContent("Tec Italy");
    await user.click(screen.getByRole("combobox", { name: "Marca" }));
    await user.click(await screen.findByRole("option", { name: "Sin marca" }));
    expect(screen.getByRole("combobox", { name: "Marca" })).toHaveTextContent("Elige o escribe una marca");
    await user.click(screen.getByRole("combobox", { name: "Marca" }));
    await user.type(await screen.findByPlaceholderText("Buscar…"), "Suavecito{Enter}");
    expect(screen.getByRole("combobox", { name: "Marca" })).toHaveTextContent("Suavecito");
    await user.click(screen.getByTestId("product-form-submit"));
    await waitFor(() => expect(db.products.items.find((item) => item.id === "prd_cera")?.brand).toBe("Suavecito"));
  });

  test("la ficha enseña las fotos y tocar una la abre en grande; sin fotos no hay sección", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp("/productos/prd_pomada");
    const gallery = await screen.findByTestId("catalog-gallery");
    await user.click(within(gallery).getByRole("button", { name: /foto 2 de 3/ }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    unmount();
    renderApp("/productos/prd_cera");
    await screen.findByText("Qué es");
    expect(screen.queryByTestId("catalog-gallery")).not.toBeInTheDocument();
  });
});
