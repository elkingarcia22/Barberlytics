import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import { CheckoutDrawer } from "../CheckoutDrawer";
import type { ModelContext } from "../calendarModel";
import type { Appointment, CalendarCatalog } from "../types";

/** El datáfono y el enlace de pago al cobrar: qué se puede elegir, la espera, el rechazo y la comprobación. */

const TOKEN = "mock-acc_admin-checkout";
const PRICE = 35;
let appointment: Appointment;
let ctx: ModelContext;

function mount(price = PRICE) {
  // Los precios de la cita mandan sobre los de lista: así el total es el que cada prueba necesita.
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === appointment.id ? { ...item, servicePrices: [price] } : item));
  const onPaid = vi.fn();
  renderWithProviders(<CheckoutDrawer open appointment={{ ...appointment, servicePrices: [price] }} onOpenChange={() => {}} ctx={ctx} onPaid={onPaid} />, { token: TOKEN });
  return onPaid;
}

const stored = () => db.calendar.appointments.find((item) => item.id === appointment.id)!;

async function choose(user: ReturnType<typeof userEvent.setup>, method: "card" | "link" | "mixed") {
  await user.click(await screen.findByTestId("checkout-method"));
  await user.click(await screen.findByTestId(`checkout-method-${method}`));
}

/** «Cobrar» y, si Configuración tiene propinas, sin propina. */
async function charge(user: ReturnType<typeof userEvent.setup>) {
  await waitFor(() => expect(screen.getByTestId("checkout-pay")).toBeEnabled());
  await user.click(screen.getByTestId("checkout-pay"));
  await user.click(await screen.findByRole("radio", { name: /sin propina|noTip/i }));
  await user.click(screen.getByTestId("checkout-tip-pay"));
}

describe("cobrar con datáfono y con enlace", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
    const found = appointmentsOn("ma", "2026-09-25")[0];
    const patch = { status: "seated" as const, payment: null, serviceIds: ["svc_corte"], servicePrices: [PRICE], products: [], online: null, checkoutDiscount: undefined, linkId: undefined };
    db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === found.id ? { ...item, ...patch } : item));
    db.settings = { ...db.settings, sections: { ...db.settings.sections, cardFee: { ...db.settings.sections.cardFee, enabled: false } }, lists: { ...db.settings.lists, taxGroups: [] } };
    appointment = { ...found, ...patch } as unknown as Appointment;
    const service = { id: "svc_corte", name: "Corte clásico", category: "Cortes", durationMin: 30, price: PRICE };
    ctx = { t: (key) => key, intl: "es-CO", formatMoney: (value) => `$${value}`, catalog: { barbers: [], clients: [], products: [], services: [service] } as CalendarCatalog };
  });

  test("el datáfono apagado se ve pero no se elige; el primero en línea queda puesto y se cobra por él", async () => {
    const user = userEvent.setup();
    const onPaid = mount();
    await choose(user, "card");
    const list = await screen.findByTestId("checkout-devices");
    await waitFor(() => expect(within(list).getByRole("radio", { name: /Caja principal.*En línea/ })).toBeChecked());
    expect(within(list).getByRole("radio", { name: /Puesto 2.*Fuera de línea/ })).toBeDisabled();
    expect(within(list).getByTestId("checkout-devices-offline")).toBeInTheDocument();
    await charge(user);
    expect(await screen.findByTestId("checkout-processing")).toHaveTextContent("Caja principal");
    await waitFor(() => expect(onPaid).toHaveBeenCalled());
    expect(stored().payment).toMatchObject({ method: "card", deviceId: "dev_caja" });
  }, 15_000);

  test("si el datáfono rechaza la tarjeta no se cobra nada y se puede cambiar la forma de pago", async () => {
    const user = userEvent.setup();
    const onPaid = mount(35.13);
    await choose(user, "card");
    await charge(user);
    expect(await screen.findByTestId("checkout-card-problem")).toHaveTextContent("rechazó la tarjeta");
    expect(onPaid).not.toHaveBeenCalled();
    expect(stored()).toMatchObject({ status: "seated", payment: null });
    await choose(user, "link");
    expect(screen.queryByTestId("checkout-card-problem")).toBeNull();
  }, 15_000);

  test("sin contacto se copia el enlace; al comprobar, primero falta y después la cita queda cobrada", async () => {
    const user = userEvent.setup();
    const onPaid = mount();
    await choose(user, "link");
    expect(screen.getByTestId("checkout-pay")).toBeDisabled();
    await user.click(await screen.findByTestId("checkout-link-copy"));
    expect(await navigator.clipboard.readText()).toMatch(/^https:\/\/pagar\.barberlytics\.com\/pay_/);
    await user.click(await screen.findByTestId("checkout-link-check"));
    await waitFor(() => expect(screen.getByTestId("checkout-link-waiting")).toHaveTextContent("Todavía no ha pagado"));
    expect(onPaid).not.toHaveBeenCalled();
    await user.click(screen.getByTestId("checkout-link-check"));
    await waitFor(() => expect(onPaid).toHaveBeenCalled());
    expect(stored().payment).toMatchObject({ method: "link", total: PRICE });
  }, 15_000);

  test("el servidor no cobra por un datáfono apagado ni crea dos enlaces por lo mismo", async () => {
    const send = async (path: string, body: unknown) => {
      const response = await fetch(`http://localhost/api${path}`, { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: JSON.stringify(body) });
      return { status: response.status, body: await response.json() };
    };
    const input = { serviceIds: ["svc_corte"], products: [], tip: 0, method: "card", deviceId: "dev_puesto2" };
    expect(await send(`/appointments/${appointment.id}/checkout`, input)).toMatchObject({ status: 422, body: { details: { reason: "device_offline" } } });
    expect(await send("/visits/checkout", { items: [{ id: appointment.id, input }] })).toMatchObject({ status: 422, body: { details: { reason: "device_offline", appointmentId: appointment.id } } });
    expect(stored().payment).toBeNull();
    const first = await send(`/appointments/${appointment.id}/payment-link`, { amount: 20 });
    const again = await send(`/appointments/${appointment.id}/payment-link`, { amount: 20 });
    expect([first.status, again.status, again.body.token]).toEqual([201, 200, first.body.token]);
    expect((await send(`/appointments/${appointment.id}/payment-link`, { amount: 0 })).status).toBe(422);
  });
});
