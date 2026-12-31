import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act } from "@testing-library/react";
import { toast } from "sonner";
import { renderWithProviders } from "@/test/render";
import { db } from "@/mocks/db";
import { barbersIn } from "@/mocks/calendar/handlers";
import { FULL_CALENDAR_ACCESS } from "../calendarAccess";
import type { ModelContext } from "../calendarModel";
import type { CalendarCatalog, CalendarDay } from "../types";
import { useCreateDraft, type CreateAppointmentInitial, type CreateDraft } from "./useCreateDraft";

/** Al crear la cita, un barbero y un servicio que no combinan: sale el que no se acaba de tocar. */

const NOW = new Date(2026, 8, 25, 8);
const DAY = new Date(2026, 8, 25);
const EMPTY_DAY = { appointments: [], blocks: [] } as unknown as CalendarDay;
const base = { branchId: "ma", avatarUrl: null, level: null, workingHours: { "5": [{ start: "09:00", end: "19:00" }] }, acceptsWalkIns: true };
const catalog: CalendarCatalog = {
  barbers: [
    { ...base, id: "b1", name: "Andrés Uno", notOffered: ["color"] },
    { ...base, id: "b2", name: "Bruno Dos", notOffered: [] },
    { ...base, id: "b3", name: "Carla Tres" },
  ],
  clients: [],
  products: [],
  services: [
    { id: "corte", name: "Corte", category: "Cortes", durationMin: 30, price: 30 },
    { id: "color", name: "Color", category: "Color", durationMin: 60, price: 80 },
  ],
};

function draftWith(initial: CreateAppointmentInitial, ownBarberId?: string): { current: CreateDraft } {
  const ctx: ModelContext = { t: (key) => key, intl: "es-CO", formatMoney: (value) => `$${value}`, catalog, ...(ownBarberId ? { access: { ...FULL_CALENDAR_ACCESS, ownBarberId } } : {}) };
  const result = {} as { current: CreateDraft };
  function Probe() {
    result.current = useCreateDraft({ open: true, ctx, initial, now: NOW, viewDate: DAY, day: EMPTY_DAY, branchId: "ma", onCreated: () => {}, onClose: () => {} });
    return null;
  }
  renderWithProviders(<Probe />);
  return result;
}

describe("barbero y servicio que no combinan", () => {
  beforeEach(() => void vi.spyOn(toast, "warning"));
  afterEach(() => vi.restoreAllMocks());

  test("al elegir un servicio que el barbero no hace, sale el barbero y se dice", () => {
    const draft = draftWith({ barberId: "b1", serviceIds: ["corte"] });
    act(() => draft.current.toggleService("color"));
    expect(draft.current.serviceIds).toEqual(["corte", "color"]);
    expect(draft.current.barberId).toBe("");
    expect(toast.warning).toHaveBeenCalledWith("Andrés no hace Color", expect.objectContaining({ description: "Elige otro barbero." }));
    // Las horas y las sugerencias salen solo de quien hace todo; de Carla no se sabe, y no se descarta.
    expect(draft.current.ableBarbers.map((barber) => barber.id)).toEqual(["b2", "b3"]);
    expect(draft.current.suggestions.length).toBeGreaterThan(0);
    expect(draft.current.suggestions.every((slot) => slot.barber.id !== "b1")).toBe(true);
  });

  test("al elegir un barbero que no hace uno de los servicios, sale solo ese servicio", () => {
    const draft = draftWith({ barberId: "b2", serviceIds: ["corte", "color"] });
    let dropped = false;
    act(() => {
      dropped = draft.current.setBarberId("b1");
    });
    expect(dropped).toBe(true);
    expect(draft.current).toMatchObject({ barberId: "b1", serviceIds: ["corte"] });
    expect(toast.warning).toHaveBeenCalledWith("Andrés no hace Color", expect.objectContaining({ description: "Elige otro servicio." }));
  });

  test("quien agenda en su columna no se quita: sale el servicio", () => {
    const draft = draftWith({ serviceIds: ["corte"] }, "b1");
    act(() => draft.current.toggleService("color"));
    expect(draft.current).toMatchObject({ barberId: "b1", serviceIds: ["corte"] });
  });

  test("si combinan, o no se sabe qué hace el barbero, no se toca nada", () => {
    const draft = draftWith({ barberId: "b2", serviceIds: ["color"] });
    act(() => {
      draft.current.setBarberId("b3");
    });
    expect(draft.current).toMatchObject({ barberId: "b3", serviceIds: ["color"] });
    expect(toast.warning).not.toHaveBeenCalled();
  });

  test("la agenda recibe de Equipo lo que cada barbero no hace", () => {
    db.reset();
    const id = barbersIn("ma")[0].id;
    db.team.members = db.team.members.map((member) => (member.id === id ? { ...member, services: member.services.map((item) => ({ ...item, offered: item.serviceId !== "svc_corte" })) } : member));
    expect(barbersIn("ma")[0].notOffered).toEqual(["svc_corte"]);
  });
});
