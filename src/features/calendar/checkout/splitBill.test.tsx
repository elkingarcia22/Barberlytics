import { beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { appointmentsOn } from "@/mocks/calendar/handlers";
import { CheckoutDrawer } from "../CheckoutDrawer";
import type { ModelContext } from "../calendarModel";
import type { Appointment, CalendarCatalog } from "../types";

/** Separar la cuenta en dos y pasar un servicio a otro barbero al cobrar. */

const TOKEN = "mock-acc_admin-split";
const DAY = "2026-09-25";
let appointment: Appointment;
let otherBarber: string;
let ctx: ModelContext;

const stored = (id = appointment.id) => db.calendar.appointments.find((item) => item.id === id)!;
const linked = () => db.calendar.appointments.filter((item) => item.linkId === `lnk_${appointment.id}` && item.id !== appointment.id);

async function split(body: unknown, account = "acc_admin", id = appointment.id) {
  const token = `mock-${account}-split-api`;
  db.sessions.set(token, account);
  const response = await fetch(`http://localhost/api/appointments/${id}/split`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
}

function mount(onPaid = vi.fn()) {
  renderWithProviders(<CheckoutDrawer open appointment={appointment} onOpenChange={() => {}} ctx={ctx} onPaid={onPaid} />, { token: TOKEN });
  return onPaid;
}

/** Cambia la cita de prueba en el servidor y en lo que recibe la caja. */
function patchAppointment(patch: Record<string, unknown>) {
  db.calendar.appointments = db.calendar.appointments.map((item) => (item.id === appointment.id ? { ...item, ...patch } : item));
  appointment = { ...appointment, ...patch } as Appointment;
}

beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
  db.settings = { ...db.settings, sections: { ...db.settings.sections, cardFee: { ...db.settings.sections.cardFee, enabled: false } }, lists: { ...db.settings.lists, taxGroups: [] } };
  const day = appointmentsOn("ma", DAY);
  const found = day[0];
  otherBarber = day.find((item) => item.barberId !== found.barberId)!.barberId;
  const product = db.products.items[0].id;
  appointment = found as unknown as Appointment;
  patchAppointment({ status: "seated", payment: null, serviceIds: ["svc_corte", "svc_barba"], servicePrices: [30, 20], products: [{ productId: product, qty: 3 }], productPrices: { [product]: 10 }, online: null, checkoutDiscount: undefined, linkId: undefined, durationMin: 60 });
  const barber = (id: string, name: string) => ({ id, branchId: "ma", name, avatarUrl: null, level: null, workingHours: {}, acceptsWalkIns: true });
  ctx = {
    t: (key) => key,
    intl: "es-CO",
    formatMoney: (value) => `$${value}`,
    catalog: {
      barbers: [barber(found.barberId, "Andrés Uno"), barber(otherBarber, "Bruno Dos")],
      clients: [],
      products: [{ id: product, name: "Cera", category: "Peinado", price: 10 }],
      services: [
        { id: "svc_corte", name: "Corte clásico", category: "Cortes", durationMin: 30, price: 30 },
        { id: "svc_barba", name: "Barba", category: "Barba", durationMin: 30, price: 20 },
      ],
    } as unknown as CalendarCatalog,
  };
});

describe("separar la cuenta en el servidor", () => {
  const draft = () => ({ serviceIds: appointment.serviceIds, products: appointment.products });

  test("lo marcado pasa a otra cita enlazada, con sus precios, y entre las dos suman lo mismo", async () => {
    const productId = appointment.products[0].productId;
    const { status, body } = await split({ ...draft(), move: { services: [1], products: [{ productId, qty: 1 }] } });
    expect(status).toBe(201);
    expect(stored()).toMatchObject({ serviceIds: ["svc_corte"], servicePrices: [30], products: [{ productId, qty: 2 }], durationMin: 30, linkId: `lnk_${appointment.id}` });
    expect(stored(body.created.id)).toMatchObject({ serviceIds: ["svc_barba"], servicePrices: [20], products: [{ productId, qty: 1 }], productPrices: { [productId]: 10 }, durationMin: 30, linkId: `lnk_${appointment.id}`, barberId: appointment.barberId, clientId: appointment.clientId, status: "seated", payment: null });
    // En la columna van seguidas: no se pisan.
    expect(new Date(body.created.start).getTime() - new Date(appointment.start).getTime()).toBe(30 * 60_000);
  });

  test("cada cuenta se queda con un servicio y no se pasan más unidades de las que hay", async () => {
    const productId = appointment.products[0].productId;
    const attempts = [
      [{ services: [0, 1], products: [] }, "keepService"],
      [{ services: [], products: [{ productId, qty: 1 }] }, "moveService"],
      [{ services: [1], products: [{ productId, qty: 4 }] }, "product"],
      [{ services: [1], products: [{ productId, qty: 2 }, { productId, qty: 2 }] }, "product"],
      [{ services: [7], products: [] }, "service"],
    ] as const;
    for (const [move, reason] of attempts) expect(await split({ ...draft(), move })).toMatchObject({ status: 422, body: { details: { reason } } });
    expect(linked()).toHaveLength(0);
  });

  test("lo pagado en línea se queda en la reserva y tiene que caber en ella", async () => {
    patchAppointment({ products: [], online: { paid: 30, tip: 0, discount: 0, method: "card", reservation: "R-1" } });
    expect(await split({ ...draft(), move: { services: [0], products: [] } })).toMatchObject({ status: 409, body: { details: { reason: "prepaid" } } });
    expect((await split({ ...draft(), move: { services: [0], products: [] }, barberId: otherBarber })).body.message).toContain("toda la cita");
    const { status, body } = await split({ ...draft(), move: { services: [1], products: [] } });
    expect(status).toBe(201);
    expect(stored().online?.paid).toBe(30);
    expect(stored(body.created.id).online).toBeNull();
  });

  test("una cuenta cobrada no se separa y un barbero no la pasa a otro", async () => {
    patchAppointment({ status: "paid" });
    expect((await split({ ...draft(), move: { services: [1], products: [] } })).status).toBe(409);
    patchAppointment({ status: "seated" });
    expect((await split({ ...draft(), move: { services: [1], products: [] }, barberId: otherBarber }, "acc_barber")).status).toBe(403);
    expect((await split({ ...draft(), move: { services: [1], products: [] }, barberId: "nadie" })).status).toBe(422);
  });
});

describe("separar la cuenta y cambiar el barbero en la caja", () => {
  test("se marca un servicio y una unidad, y la cuenta que queda se cobra sola", async () => {
    const user = userEvent.setup();
    const onPaid = mount();
    await user.click(await screen.findByTestId("checkout-split"));
    const page = await screen.findByTestId("checkout-split-page");
    expect(screen.getByTestId("checkout-split-confirm")).toBeDisabled();
    await user.click(within(page).getByRole("checkbox", { name: /Cera/ }));
    // Solo productos no alcanza: la cuenta nueva también necesita un servicio.
    expect(within(page).getByRole("status")).toHaveTextContent("La cuenta nueva necesita al menos un servicio.");
    expect(screen.getByTestId("checkout-split-confirm")).toBeDisabled();
    await user.click(within(page).getByRole("button", { name: /Quitar uno: Cera/ }));
    await user.click(within(page).getByRole("button", { name: /Quitar uno: Cera/ }));
    await user.click(within(page).getByRole("checkbox", { name: /Barba/ }));
    expect(within(page).getByTestId("checkout-split-totals")).toHaveTextContent(/Esta cuenta\$50.*Cuenta nueva\$30/);
    await user.click(screen.getByTestId("checkout-split-confirm"));
    await waitFor(() => expect(screen.getByTestId("checkout-total")).toHaveTextContent("$50"));
    // La nueva se ofrece para cobrarla junta, sin marcar.
    expect(screen.getAllByTestId("checkout-visit-item")).toHaveLength(2);
    // Con un solo servicio ya no hay nada que separar.
    expect(screen.queryByTestId("checkout-split")).toBeNull();
    await waitFor(() => expect(screen.getByTestId("checkout-pay")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-pay"));
    await user.click(await screen.findByRole("radio", { name: /sin propina|noTip/i }));
    await user.click(screen.getByTestId("checkout-tip-pay"));
    await waitFor(() => expect(onPaid).toHaveBeenCalled());
    expect(stored().payment).toMatchObject({ total: 50 });
    expect(linked()).toMatchObject([{ status: "seated", payment: null, serviceIds: ["svc_barba"] }]);
  }, 20_000);

  test("con varios servicios, el del otro barbero va en su cita y las dos se cobran juntas", async () => {
    const user = userEvent.setup();
    const onPaid = mount();
    await user.click(await screen.findByRole("button", { name: "Cambiar barbero de Barba: Andrés Uno" }));
    await user.click(await screen.findByRole("menuitemradio", { name: /Bruno Dos/ }));
    await waitFor(() => expect(linked()).toMatchObject([{ barberId: otherBarber, serviceIds: ["svc_barba"] }]));
    await waitFor(() => expect(screen.getByTestId("checkout-total")).toHaveTextContent("$80"));
    expect(stored().barberId).toBe(appointment.barberId);
    await waitFor(() => expect(screen.getByTestId("checkout-pay")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-pay"));
    await user.click(await screen.findByRole("radio", { name: /sin propina|noTip/i }));
    await user.click(screen.getByTestId("checkout-tip-pay"));
    await waitFor(() => expect(onPaid).toHaveBeenCalled());
    expect([stored().payment?.total, linked()[0].payment?.total]).toEqual([60, 20]);
  }, 20_000);

  test("con un solo servicio la cita entera pasa al otro barbero y «sin cita» sigue siéndolo", async () => {
    patchAppointment({ serviceIds: ["svc_corte"], servicePrices: [30], walkIn: true, source: "walkin" });
    const user = userEvent.setup();
    mount();
    await user.click(await screen.findByRole("button", { name: "Cambiar barbero de Corte clásico: Andrés Uno" }));
    await user.click(await screen.findByRole("menuitemradio", { name: /Bruno Dos/ }));
    await waitFor(() => expect(stored()).toMatchObject({ barberId: otherBarber, walkIn: true, source: "walkin", status: "seated" }));
    expect(await screen.findByRole("button", { name: "Cambiar barbero de Corte clásico: Bruno Dos" })).toBeInTheDocument();
    expect(linked()).toHaveLength(0);
  }, 20_000);
});
