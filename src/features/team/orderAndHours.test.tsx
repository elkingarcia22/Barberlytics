import { beforeEach, describe, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { renderWithProviders, screen, waitFor, within } from "@/test/render";
import { AccessProvider, buildAccess } from "@/features/access";
import type { ScreenActionsProps } from "@/components/app-shell";
import { ShiftWeekGrid } from "@/components/scheduling";
import { db } from "@/mocks/db";
import { BarberOrderPage } from "./BarberOrderPage";
import { LevelsPage } from "./LevelsPage";
import { ClosuresView } from "./hours/ClosuresView";
import { rankedBy } from "./teamUtils";

/* La barra de acciones vive en el marco de la app: aquí sus acciones se pintan como botones. */
vi.mock("@/components/app-shell", async (load) => ({
  ...(await load<typeof import("@/components/app-shell")>()),
  ScreenActions: ({ actions }: ScreenActionsProps) => actions.map((action) => <button key={action.id} type="button" onClick={() => action.onSelect?.()}>{action.label}</button>),
}));

const TOKEN = "mock-acc_admin-test";
const PAGE_TIMEOUT = 60_000;
const NOW = new Date(2026, 9, 21, 10);

const call = (path: string, method = "GET", body?: unknown) =>
  fetch(`http://localhost:3000/api${path}`, { method, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
const closure = (date: string, name: string, open: { start: string; end: string } | null = null) => ({ branchId: "ma", date, name, open });
const asOwner = (page: React.ReactNode) => renderWithProviders(<AccessProvider value={buildAccess({ role: "owner" })}>{page}</AccessProvider>, { token: TOKEN });
const orderOf = (branchId: string) => db.team.orders.find((order) => order.branchId === branchId);

beforeEach(() => {
  db.reset();
  db.sessions.set(TOKEN, "acc_admin");
});

test("lo que no está en el orden guardado queda al final, como venía", () => {
  const items = ["a", "b", "c", "d"].map((id) => ({ id }));
  expect(rankedBy(items, ["c", "a"]).map((item) => item.id)).toEqual(["c", "a", "b", "d"]);
});

describe("editar un cierre", () => {
  test("cambia el que estaba, avisa de los dos días y no pisa otro cierre", async () => {
    const first = await (await call("/team/schedule/closures", "POST", closure("2026-12-24", "Nochebuena"))).json();
    await call("/team/schedule/closures", "POST", closure("2026-12-31", "Fin de año"));
    expect((await call(`/team/schedule/closures/${first.id}`, "PUT", closure("2026-12-31", "Nochebuena"))).status).toBe(409);
    expect((await call(`/team/schedule/closures/${first.id}`, "PUT", closure("2026-12-23", "Inventario", { start: "13:00", end: "09:00" }))).status).toBe(422);
    db.team.scheduleLog = [];
    const moved = await (await call(`/team/schedule/closures/${first.id}`, "PUT", closure("2026-12-23", "Inventario", { start: "09:00", end: "13:00" }))).json();
    expect(moved).toMatchObject({ id: first.id, date: "2026-12-23", name: "Inventario" });
    expect(db.team.closures).toHaveLength(2);
    expect(new Set(db.team.scheduleLog.map((item) => item.date))).toEqual(new Set(["2026-12-24", "2026-12-23"]));
    expect((await call("/team/schedule/closures/no-existe", "PUT", closure("2026-12-20", "X"))).status).toBe(404);
  });

  test("el lápiz abre el cierre con lo que tenía y lo guarda", async () => {
    await call("/team/schedule/closures", "POST", closure("2026-12-24", "Nochebuena", { start: "09:00", end: "13:00" }));
    const user = userEvent.setup();
    renderWithProviders(<ClosuresView branchId="ma" manages today={NOW} />, { token: TOKEN });
    await user.click(await screen.findByRole("button", { name: /Editar el cierre del/ }));
    const name = screen.getByTestId("closure-name");
    expect(name).toHaveValue("Nochebuena");
    expect(screen.getByTestId("closure-full-day")).not.toBeChecked();
    await user.clear(name);
    await user.type(name, "Media jornada");
    await user.click(screen.getByTestId("closure-save"));
    expect(await screen.findByText("Media jornada")).toBeInTheDocument();
    expect(screen.queryByTestId("closure-form")).not.toBeInTheDocument();
    expect(db.team.closures).toHaveLength(1);
  }, PAGE_TIMEOUT);
});

describe("orden por nivel", { timeout: PAGE_TIMEOUT }, () => {
  test("mover solo un nivel no fija el orden de sus barberos: siguen al calendario", async () => {
    const user = userEvent.setup();
    asOwner(<BarberOrderPage />);
    await user.click(await screen.findByRole("tab", { name: "Nivel" }));
    within(await screen.findByRole("list", { name: "Niveles" })).getAllByRole("button")[1].focus();
    await user.keyboard(" {ArrowUp} ");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(orderOf("ma")?.levels?.[0]).toBe(db.team.levels[1].id));
    expect(orderOf("ma")?.byLevel ?? []).toEqual([]);
  });

  test("ordena los niveles y sus barberos sin tocar el calendario, y Niveles lo respeta", async () => {
    const calendar = [...(orderOf("ma")?.calendar ?? [])];
    const user = userEvent.setup();
    const { unmount } = asOwner(<BarberOrderPage />);
    await user.click(await screen.findByRole("tab", { name: "Nivel" }));
    const levels = within(await screen.findByRole("list", { name: "Niveles" }));
    const names = db.team.levels.map((level) => level.name);
    const second = levels.getAllByRole("button")[1];
    second.focus();
    await user.keyboard(" {ArrowUp} ");
    const group = db.team.levels.map((level) => screen.queryByRole("list", { name: level.name })).find((list) => list && within(list).getAllByRole("button").length > 1)!;
    const firstBarber = within(group).getAllByRole("listitem")[0].textContent;
    within(group).getAllByRole("button")[1].focus();
    await user.keyboard(" {ArrowUp} ");
    expect(within(group).getAllByRole("listitem")[1].textContent?.replace(/^\d/, "")).toBe(firstBarber?.replace(/^\d/, ""));
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(orderOf("ma")?.levels?.[0]).toBe(db.team.levels[1].id));
    expect(orderOf("ma")?.byLevel?.length).toBeGreaterThan(0);
    expect(orderOf("ma")?.calendar).toEqual(calendar);
    unmount();
    asOwner(<LevelsPage />);
    const list = await screen.findByTestId("levels-list");
    const text = list.textContent ?? "";
    expect(text.indexOf(names[1])).toBeLessThan(text.indexOf(names[0]));
  });
});

test("la semana dice cuántos trabajan cada día del total", () => {
  const monday = new Date(2026, 9, 19);
  const tuesday = new Date(2026, 9, 20);
  const range = { start: "09:00", end: "18:00" };
  const row = (id: string, second: typeof range | null) => ({ id, name: id, days: [{ date: monday, range }, { date: tuesday, range: second }] });
  renderWithProviders(<ShiftWeekGrid days={[monday, tuesday]} today={monday} rows={[row("Ana", range), row("Luis", null)]} />, {});
  expect(screen.getByText("Trabajan 2 de 2")).toBeInTheDocument();
  expect(screen.getByText("Trabajan 1 de 2")).toBeInTheDocument();
});
