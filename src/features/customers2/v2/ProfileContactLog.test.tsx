import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import { AccessProvider, buildAccess } from "@/features/access";
import { messageStatusKey } from "@/features/calendar/messages";
import { BookProfilePage } from "../BookProfilePage";
import { contactLogOf, filterContacts, NO_CONTACT_FILTERS } from "../contactLog";
import type { CustomerMessage } from "@/features/customers/relationship";

const TOKEN = "mock-acc_admin-avisos";
const open = async () => {
  const user = userEvent.setup();
  renderWithProviders(
    <AccessProvider value={buildAccess({ role: "owner" })}>
      <Routes>
        <Route path="/clientes/:id" element={<BookProfilePage />} />
      </Routes>
    </AccessProvider>,
    { route: "/clientes/cli_029?pestana=relacion", token: TOKEN }
  );
  await user.click(await screen.findByRole("tab", { name: /^Lo que se le escribió/ }));
  await screen.findByTestId("customer-messages");
  return user;
};
const rows = () => screen.queryAllByTestId("contact-message");

describe("historial de avisos en la ficha", () => {
  beforeEach(() => {
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  test("cada aviso dice por dónde salió, en qué quedó y, si falló, por qué", async () => {
    await open();
    const all = rows().map((row) => row.textContent ?? "");
    expect(all.some((text) => text.includes("Correo") && text.includes("El buzón está lleno") && text.includes("No entregado"))).toBe(true);
    expect(all.some((text) => text.includes("SMS") && text.includes("Enviado, sin confirmar"))).toBe(true);
    expect(all.some((text) => text.includes("WhatsApp") && text.includes("Entregado"))).toBe(true);
    expect(all.some((text) => text.includes("No salió"))).toBe(true);
  });

  test("se filtra por canal y por tipo, y se limpia", async () => {
    const user = await open();
    const total = rows().length;
    await user.click(screen.getByTestId("contacts-filters-button"));
    await user.click(await screen.findByTestId("contacts-filter-channel"));
    await user.click(await screen.findByRole("option", { name: "Correo" }));
    await waitFor(() => expect(rows()).toHaveLength(2));
    expect(rows().every((row) => row.textContent?.includes("Correo"))).toBe(true);
    await user.click(screen.getByTestId("contacts-filter-type"));
    await user.click(await screen.findByRole("option", { name: "Confirmación de la cita" }));
    await waitFor(() => expect(rows()).toHaveLength(0));
    await user.click(screen.getByTestId("contacts-filters-clear"));
    await waitFor(() => expect(rows()).toHaveLength(total));
  });
});

describe("modelo", () => {
  const message = (id: string, at: string): CustomerMessage => ({ id, at, appointmentId: "", kind: "confirmation", channel: "sms", status: "sent", delivery: null, simulated: false, error: null, to: null, branchId: null });

  test("las fechas cuentan los dos días enteros", () => {
    const at = (day: number, hour: number) => new Date(2026, 11, day, hour).toISOString();
    const log = contactLogOf([message("before", at(9, 23)), message("first", at(10, 0)), message("last", at(12, 23)), message("after", at(13, 0))], []);
    expect(filterContacts(log, { ...NO_CONTACT_FILTERS, range: { from: new Date(2026, 11, 10), to: new Date(2026, 11, 12) } }).map((item) => item.id)).toEqual(["last", "first"]);
  });

  test("que saliera no es que llegara", () => {
    const base = { status: "sent" as const, simulated: false, delivery: null };
    expect(messageStatusKey(base)).toBe("calendar.messages.status.sent");
    expect(messageStatusKey({ ...base, delivery: "delivered" })).toBe("calendar.messages.status.delivered");
    expect(messageStatusKey({ ...base, status: "failed" })).toBe("calendar.messages.status.failed");
    expect(messageStatusKey({ ...base, status: "failed", delivery: "undelivered" })).toBe("calendar.messages.status.undelivered");
    expect(messageStatusKey({ ...base, simulated: true })).toBe("calendar.messages.status.simulated");
  });
});
