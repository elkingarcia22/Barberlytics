import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router";
import { db } from "@/mocks/db";
import { server } from "@/mocks/server";
import { AccessProvider, buildAccess } from "@/features/access";
import { fireEvent, renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { CampaignDrawer } from "./CampaignDrawer";
import { isPastSchedule, scheduleOf } from "./campaignSchedule";

const TOKEN = "mock-acc_admin-campaign-schedule";
const WAIT = 15_000;
const PAST = "Esa hora ya pasó: elige una más tarde.";
/** Miércoles 7 de octubre de 2026, 3:00 p. m.: la hora que propone el formulario (10:00) ya pasó. */
const AFTERNOON = new Date(2026, 9, 7, 15, 0);

class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("la hora de una campaña programada", () => {
  test("junta el día y la hora elegidos en un instante", () => {
    expect(scheduleOf(new Date(2026, 9, 7), "16:30")).toEqual(new Date(2026, 9, 7, 16, 30));
    expect(scheduleOf(undefined, "16:30")).toBeNull();
  });

  test("ya pasó si es antes o justo ahora; sin hora elegida no hay nada vencido", () => {
    expect(isPastSchedule(new Date(2026, 9, 7, 14, 59), AFTERNOON)).toBe(true);
    expect(isPastSchedule(AFTERNOON, AFTERNOON)).toBe(true);
    expect(isPastSchedule(new Date(2026, 9, 7, 15, 1), AFTERNOON)).toBe(false);
    expect(isPastSchedule(null, AFTERNOON)).toBe(false);
  });
});

describe("programar una campaña para hoy", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", InertObserver);
  });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: AFTERNOON });
    db.reset();
    db.sessions.set(TOKEN, "acc_admin");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Llega hasta «Envío» y elige hoy: la hora propuesta son las 10:00. */
  async function openWithToday() {
    const ids = db.calendar.clients.map((client) => client.id);
    const sent: unknown[] = [];
    server.use(
      http.post("*/campaigns", async ({ request }) => {
        sent.push(await request.json());
        return HttpResponse.json({}, { status: 500 });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(
      <AccessProvider value={buildAccess({ role: "owner" })}>
        <Routes>
          <Route path="*" element={<CampaignDrawer onClose={() => {}} initialSelected={ids} />} />
        </Routes>
      </AccessProvider>,
      { token: TOKEN },
    );
    await waitFor(() => expect(screen.getByTestId("campaign-next")).toBeEnabled(), { timeout: WAIT });
    await user.click(screen.getByTestId("campaign-next"));
    await user.click(await screen.findByTestId("campaign-next"));
    await waitFor(() => expect(screen.getByTestId("campaign-send")).toBeEnabled(), { timeout: WAIT });
    await user.click(screen.getByRole("tab", { name: "Programar" }));
    const schedule = await screen.findByTestId("campaign-schedule");
    await user.click(within(schedule).getByRole("button", { name: /día/i }));
    const today = document.querySelector<HTMLElement>("[data-today] button, button[data-today], .rdp-today button");
    expect(today).not.toBeNull();
    await user.click(today!);
    return { user, sent };
  }

  const typeTime = (value: string) => {
    const input = screen.getByTestId("campaign-schedule-time");
    const field = input.matches("input") ? input : within(input).getByRole("combobox");
    fireEvent.change(field, { target: { value } });
    fireEvent.blur(field);
  };

  test("con una hora que ya pasó lo dice y no deja mandar; al elegir una más tarde, sí", async () => {
    await openWithToday();
    expect(await screen.findByText(PAST)).toBeInTheDocument();
    expect(screen.getByTestId("campaign-send")).toBeDisabled();
    typeTime("18:00");
    await waitFor(() => expect(screen.queryByText(PAST)).not.toBeInTheDocument());
    expect(screen.getByTestId("campaign-send")).toBeEnabled();
  }, WAIT * 3);

  test("si la hora vence con el formulario abierto, al mandar avisa y no sale nada", async () => {
    const { user, sent } = await openWithToday();
    typeTime("15:30");
    await waitFor(() => expect(screen.getByTestId("campaign-send")).toBeEnabled());
    vi.setSystemTime(new Date(2026, 9, 7, 15, 31));
    await user.click(screen.getByTestId("campaign-send"));
    expect(await screen.findByText(PAST)).toBeInTheDocument();
    expect(sent).toHaveLength(0);
  }, WAIT * 3);
});
