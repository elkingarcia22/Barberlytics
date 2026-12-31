import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { renderWithProviders, screen, userEvent, waitFor } from "@/test/render";
import { db } from "@/mocks/db";
import { entryOf } from "@/app/versionCheck";
import { errorReport } from "@/lib/errorReport";
import { AccessProvider, buildAccess } from "@/features/access";
import { PersonalSettings } from "@/features/settings/sections/PersonalSettings";
import { appleCalendarUrl, googleCalendarUrl } from "./accountApi";
import { freshNotices } from "./browserNotices";

const token = (account: string) => {
  const value = `mock-${account}-ui`;
  db.sessions.set(value, account);
  return value;
};
const open = (account: string, role: "owner" | "barbero-comision", previewing = false) =>
  renderWithProviders(
    <AccessProvider value={buildAccess({ role, previewing })}>
      <PersonalSettings />
    </AccessProvider>,
    { token: token(account) }
  );

beforeEach(() => {
  db.reset();
  window.localStorage.clear();
});
afterEach(() => vi.unstubAllGlobals());

describe("Mi cuenta", () => {
  test("el dueño ve sus datos y su plan, sin agenda que conectar", async () => {
    open("acc_admin", "owner");
    expect(await screen.findByText("Carolina Vargas")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver tu plan" })).toHaveAttribute("href", "/configuracion/facturacion");
    expect(screen.queryByText("Tu agenda en otro calendario")).not.toBeInTheDocument();
  });

  test("un barbero conecta su agenda y al desconectarla se pregunta", async () => {
    open("acc_barber", "barbero-comision");
    const user = userEvent.setup();
    await user.click(await screen.findByTestId("feed-connect"));
    expect(((await screen.findByTestId("feed-url")) as HTMLInputElement).value).toMatch(/\.ics$/);
    await user.click(screen.getByTestId("feed-disconnect"));
    await user.click(await screen.findByRole("button", { name: "Desconectar" }));
    expect(await screen.findByTestId("feed-connect")).toBeInTheDocument();
  });

  test("mirando como otro rol no salen los datos de la cuenta", async () => {
    open("acc_admin", "barbero-comision", true);
    expect(await screen.findByRole("heading", { name: "Idioma" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByTestId("account-data")).not.toBeInTheDocument());
    expect(screen.queryByTestId("push-switch")).not.toBeInTheDocument();
  });

  test("los avisos se encienden con permiso y se registran", async () => {
    vi.stubGlobal("Notification", Object.assign(vi.fn(), { permission: "granted", requestPermission: () => Promise.resolve("granted") }));
    open("acc_admin", "owner");
    const user = userEvent.setup();
    await user.click(await screen.findByTestId("push-switch"));
    await waitFor(() => expect(db.accounts.byId.acc_admin?.pushDevices).toHaveLength(1));
    await waitFor(() => expect(screen.getByTestId("push-switch")).toBeChecked());
  });
});

describe("piezas", () => {
  test("los enlaces de calendario", () => {
    expect(appleCalendarUrl("https://a.example/x.ics")).toBe("webcal://a.example/x.ics");
    expect(googleCalendarUrl("https://a.example/x.ics")).toContain(encodeURIComponent("webcal://a.example/x.ics"));
  });

  test("solo es nuevo lo que no estaba y sigue sin leer", () => {
    const items = [{ id: "a", unread: true }, { id: "b", unread: true }, { id: "c", unread: false }];
    expect(freshNotices(null, items)).toEqual([]);
    expect(freshNotices(new Set(["a"]), items).map((item) => item.id)).toEqual(["b"]);
  });

  test("la versión se lee del archivo de arranque", () => {
    expect(entryOf('<script type="module" crossorigin src="/assets/index-a1.js"></script>')).toBe("/assets/index-a1.js");
    expect(entryOf("<p>mantenimiento</p>")).toBeNull();
  });

  test("el informe no lleva los parámetros de la dirección", () => {
    window.history.replaceState(null, "", "/clientes?buscar=Ana");
    expect(errorReport(new Error("falló"))).toContain("/clientes");
    expect(errorReport(new Error("falló"))).not.toContain("Ana");
  });
});
