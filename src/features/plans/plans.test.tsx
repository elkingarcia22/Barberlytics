import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { tipView } from "@/features/calendar/checkoutMath";
import { SettingsSectionPage } from "@/features/settings/SettingsSectionPage";
import { db } from "@/mocks/db";
import { startPlan } from "@/mocks/settings/plan";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { InvoicePage } from "./InvoicePage";
import { PlanGate } from "./PlanGate";
import { PlanPaymentPage } from "./PlanPaymentPage";
import { PlansPage } from "./PlansPage";
import { planTotal } from "./plansTypes";

const TOKEN = "mock-acc_admin-plans";
const plan = () => db.settings.sections.billing.plan as { cycle: string; status?: string; price: number };

function renderAt(route: string, token: string | null = TOKEN) {
  if (token) db.sessions.set(token, "acc_admin");
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<PlanGate isOwner onLogout={() => undefined} />} />
      <Route path="/planes" element={<PlansPage />} />
      <Route path="/planes/pago/:id" element={<PlanPaymentPage />} />
      <Route path="/facturacion/factura/:id" element={<InvoicePage />} />
      <Route path="/configuracion/:seccion" element={<SettingsSectionPage />} />
    </Routes>,
    { route, token: token ?? undefined }
  );
}

describe("el plan de la barbería", () => {
  beforeEach(() => db.reset());

  test("el total suma los meses, resta el descuento y cobra desde la segunda sucursal", () => {
    const annual = { id: "a", name: "Grow", cycle: "annual" as const, pricePerMonth: 50, months: 12, discount: 20 };
    expect(planTotal(annual, 1, 100)).toMatchObject({ base: 600, discount: 120, extra: 0, total: 480 });
    expect(planTotal(annual, 3, 100)).toMatchObject({ extraBranches: 2, extra: 2400, total: 2880 });
  });

  test("se cambia de plan: si el pago no pasa no cambia nada, y al reintentar queda activo con su factura", async () => {
    const user = userEvent.setup();
    renderAt("/planes");
    await user.click(await screen.findByRole("radio", { name: "Mensual" }));
    await waitFor(() => expect(screen.getByTestId("plan-buy")).toHaveTextContent("Elegir este plan"));
    await user.click(screen.getByTestId("plan-buy"));
    await user.click(await screen.findByTestId("plan-decline"));
    expect(await screen.findByTestId("plan-declined")).toBeInTheDocument();
    expect(plan().cycle).toBe("annual");
    await user.click(screen.getByTestId("plan-retry"));
    await user.click(await screen.findByTestId("plan-approve"));
    expect(await screen.findByTestId("plan-approved")).toBeInTheDocument();
    // Cuatro sucursales: la primera va en el plan y las otras tres se suman.
    expect(plan()).toMatchObject({ cycle: "monthly", status: "active", price: 350 });
    await user.click(screen.getByTestId("plan-continue"));
    expect((await screen.findAllByRole("row")).length).toBe(4);
  });

  test("quien no tiene cuenta elige entre probar y comprar", async () => {
    const user = userEvent.setup();
    renderAt("/planes", null);
    await user.click(await screen.findByTestId("plan-try"));
    expect(await screen.findByTestId("signup-form")).toBeInTheDocument();
    expect(screen.getByText("Tu prueba gratis")).toBeInTheDocument();
  });

  test("las tarjetas: agregar una, volverla principal y borrar la otra", async () => {
    const user = userEvent.setup();
    renderAt("/configuracion/facturacion");
    await user.click(await screen.findByTestId("plan-card-add"));
    await user.click(await screen.findByTestId("plan-approve"));
    await user.click(await screen.findByTestId("plan-continue"));
    await screen.findByTestId("plan-cards");
    await user.click(await screen.findByRole("button", { name: "Usar como principal" }));
    await user.click(await screen.findByRole("button", { name: "Borrar la tarjeta visa terminada en 4242" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Borrar" }));
    await waitFor(() => expect(db.settings.sections.billing.methods).toHaveLength(1));
    expect(db.settings.sections.billing.method).toMatchObject({ brand: "amex" });
  });

  test("cada factura se abre para guardarla en PDF", async () => {
    renderAt("/facturacion/factura/inv_002");
    expect(await screen.findByTestId("invoice")).toHaveTextContent("Barbería Demo LLC");
    expect(screen.getByTestId("invoice-print")).toBeInTheDocument();
  });

  test("sin pagar todavía, la plataforma no se abre; al día no estorba", async () => {
    startPlan("grow_monthly", false);
    const view = renderAt("/");
    expect(await screen.findByText("Falta pagar tu plan")).toBeInTheDocument();
    expect(screen.getByTestId("plan-renew")).toBeInTheDocument();
    view.unmount();
    startPlan("grow_monthly", true);
    renderAt("/");
    await waitFor(() => expect(screen.queryByTestId("plan-gate")).toBeNull());
  });
});

describe("qué propinas ve el cajero", () => {
  const options = [
    { id: "p15", type: "percent" as const, value: 15 },
    { id: "p20", type: "percent" as const, value: 20 },
    { id: "a5", type: "amount" as const, value: 5 },
  ];

  test("abre en la pestaña de la marcada; con «Solo monto» no deja marcado un porcentaje que no se ve", () => {
    expect(tipView(options, { defaultId: "a5", checkout: "unset" })).toEqual({ tabs: ["percent", "amount"], firstTab: "amount", selected: "a5" });
    expect(tipView(options, { defaultId: "p20", checkout: "amount" })).toEqual({ tabs: ["amount"], firstTab: "amount", selected: null });
  });

  test("con las dos, abre la que se eligió; sin opciones de un tipo, esa pestaña no sale", () => {
    expect(tipView(options, { defaultId: "p20", checkout: "both", firstTab: "amount" })).toMatchObject({ firstTab: "amount", selected: null });
    expect(tipView(options.slice(0, 2), { defaultId: null, checkout: "both", firstTab: "amount" })).toMatchObject({ tabs: ["percent"], firstTab: "percent" });
  });
});
