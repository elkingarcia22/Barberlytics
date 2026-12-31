import { beforeEach, describe, expect, test, vi } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { accountTaxPercent } from "@/mocks/settings/branchRules";
import { AccessContext } from "@/features/access/useAccess";
import { buildAccess, type Access } from "@/features/access";
import { NO_TAX_GROUP } from "@/features/branches/tax";
import { ProductProfilePage } from "@/features/products/ProductProfilePage";
import { inputFromProduct, type CatalogProduct } from "@/features/products/types";
import { ServiceProfilePage } from "@/features/services/ServiceProfilePage";
import { emptyServiceInput, inputFromService, type ServiceDetail } from "@/features/services/types";
import type { ScreenActionsProps } from "@/components/app-shell";

/* jsdom no tiene canvas. */
vi.mock("@/components/charts/EChart", () => ({ EChart: () => <div /> }));
vi.mock("@/components/app-shell", async (load) => ({
  ...(await load<typeof import("@/components/app-shell")>()),
  ScreenActions: ({ actions }: ScreenActionsProps) => actions.map((action) => <button key={action.id} type="button" onClick={() => action.onSelect?.()}>{action.label}</button>),
}));

const OWNER = "mock-acc_admin-test";
const MANAGER = "mock-acc_manager-test";
const call = (path: string, method = "GET", body?: unknown, token = OWNER) =>
  fetch(`http://localhost:3000/api${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
const getService = async (id: string) => (await (await call(`/services/${id}?branchId=ma`)).json()) as ServiceDetail;
const manage = (branchIds: string[]) => {
  db.team.members = db.team.members.map((member) => (member.id === "team-02" ? { ...member, branchIds } : member));
};

const pages = (
  <Routes>
    <Route path="/servicios/:id" element={<ServiceProfilePage />} />
    <Route path="/productos/:id" element={<ProductProfilePage />} />
  </Routes>
);
const renderApp = (route: string, access?: Access, token = OWNER) => renderWithProviders(access ? <AccessContext.Provider value={access}>{pages}</AccessContext.Provider> : pages, { route, token });

beforeEach(() => {
  db.reset();
  db.sessions.set(OWNER, "acc_admin");
  db.sessions.set(MANAGER, "acc_manager");
});

describe("el impuesto sale de Configuración", () => {
  test("la tasa es la del impuesto elegido, ninguna o la de la sucursal", async () => {
    const corte = await getService("svc_corte");
    expect(corte).toMatchObject({ taxGroupId: null, taxRate: null });
    const line = { services: [{ id: "svc_corte", amount: 40 }], products: [] };
    expect(accountTaxPercent("ma", line)).toBe(6.25);

    const input = inputFromService(corte);
    const saved = (await (await call("/services/svc_corte?branchId=ma", "PATCH", { ...input, taxGroupId: "tax_nc" })).json()) as ServiceDetail;
    expect(saved.taxRate).toBe(7.25);
    expect(accountTaxPercent("ma", line)).toBe(7.25);

    await call("/services/svc_corte?branchId=ma", "PATCH", { ...input, taxGroupId: NO_TAX_GROUP });
    expect(accountTaxPercent("ma", line)).toBe(0);
    expect((await call("/services/svc_corte?branchId=ma", "PATCH", { ...input, taxGroupId: "tax_x" })).status).toBe(422);
  });

  test("si la tasa cambia en Configuración, cambia lo que se cobra", () => {
    db.settings = { ...db.settings, lists: { ...db.settings.lists, taxGroups: db.settings.lists.taxGroups.map((item) => (item.id === "tax_special" ? { ...item, taxes: [{ name: "Especial", percent: 10 }] } : item)) } };
    expect(accountTaxPercent("ma", { services: [{ id: "svc_tinte", amount: 70 }], products: [] })).toBe(10);
  });

  test("no se borra un impuesto que usa un servicio o producto", async () => {
    expect((await call("/settings/lists/taxGroups/tax_special", "DELETE")).status).toBe(409);
    db.services = { ...db.services, items: db.services.items.map((item) => ({ ...item, taxGroupId: null })) };
    db.products = { ...db.products, items: db.products.items.map((item) => ({ ...item, taxGroupId: null })) };
    expect((await call("/settings/lists/taxGroups/tax_special", "DELETE")).status).toBe(200);
  });
});

describe("en qué sucursales está activo", () => {
  test("al crear nace en las elegidas y, sin elegir, solo en la que se mira", async () => {
    const input = { ...emptyServiceInput("service", "cat_extras", "ma"), price: 20 };
    const two = (await (await call("/services", "POST", { ...input, name: "Dos sucursales", branchId: "ma", activeBranchIds: ["ma", "ut"] })).json()) as ServiceDetail;
    expect(two.activeBranchIds).toEqual(["ma", "ut"]);
    const one = (await (await call("/services", "POST", { ...input, name: "Una sucursal", branchId: "ma", activeBranchIds: undefined })).json()) as ServiceDetail;
    expect(one.activeBranchIds).toEqual(["ma"]);
  });

  test("quien no maneja una sucursal no la puede cambiar, y lo demás sí se guarda", async () => {
    manage(["ma", "nc"]);
    const product = (await (await call("/products/prd_peine?branchId=ma", "GET", undefined, MANAGER)).json()) as CatalogProduct;
    expect(product.activeBranchIds).toEqual(["nc", "ri"]);
    const input = inputFromProduct(product);
    const patch = (activeBranchIds: string[]) => call("/products/prd_peine?branchId=ma", "PATCH", { ...input, activeBranchIds }, MANAGER);
    expect((await patch(["nc"])).status).toBe(403);
    const saved = (await (await patch(["ri", "ma"])).json()) as CatalogProduct;
    expect(saved).toMatchObject({ activeBranchIds: ["ri", "ma"], active: true });
  });
});

describe("en pantalla", () => {
  test("el dueño elige impuesto y sucursales de un servicio, y la ficha los enseña", async () => {
    const user = userEvent.setup();
    renderApp("/servicios/svc_cera");
    const card = await screen.findByTestId("catalog-branches-card");
    expect(within(card).getAllByText("Inactivo")).toHaveLength(2);
    expect(screen.getByText("Más el impuesto de la sucursal")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Editar/ }));
    const drawer = await screen.findByTestId("service-form");
    expect(within(drawer).getByTestId("service-form-branches-ma")).not.toBeChecked();
    await user.click(within(drawer).getByTestId("service-form-branches-all"));
    expect(within(drawer).getByTestId("service-form-branches-all")).toBeDisabled();
    await user.click(within(drawer).getByTestId("service-form-branches-ut"));
    await user.click(within(drawer).getByTestId("service-form-more"));
    await user.click(within(drawer).getByTestId("service-form-tax"));
    await user.click(await screen.findByRole("option", { name: "North Carolina · 7,25%" }));
    await user.click(screen.getByTestId("service-form-submit"));

    expect(await screen.findByText("Más 7,25% de impuesto")).toBeInTheDocument();
    expect(screen.getByText("North Carolina · 7,25%")).toBeInTheDocument();
    await waitFor(() => expect(within(screen.getByTestId("catalog-branches-card")).getAllByText("Inactivo")).toHaveLength(1));
  });

  test("el producto las enseña igual; quien maneja una sola no las ve", async () => {
    const user = userEvent.setup();
    const access = buildAccess({ role: "admin", member: { id: "team-02", name: "Julián Ospina" } });
    manage(["ma", "nc"]);
    const view = renderApp("/productos/prd_locion", access, MANAGER);
    expect(await screen.findByText("Tasa especial · 8%")).toBeInTheDocument();
    expect(within(await screen.findByTestId("catalog-branches-card")).getAllByText("Activo")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: /Editar/ }));
    expect(await screen.findByTestId("product-form-branches-nc")).toBeChecked();
    expect(screen.queryByTestId("product-form-branches-ut")).not.toBeInTheDocument();
    view.unmount();

    manage(["ma"]);
    renderApp("/productos/prd_locion", access, MANAGER);
    await user.click(await screen.findByRole("button", { name: /Editar/ }));
    await screen.findByTestId("product-form");
    expect(screen.queryByTestId("product-form-branches")).not.toBeInTheDocument();
    expect(screen.queryByTestId("catalog-branches-card")).not.toBeInTheDocument();
  });
});
