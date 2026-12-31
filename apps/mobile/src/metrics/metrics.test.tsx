import { act, fireEvent, renderHook, screen } from "@testing-library/react-native";

import { router, useLocalSearchParams } from "expo-router";

import type { Appointment } from "@/features/calendar/types";
import { NO_MEMBER } from "@/features/metrics/metricsTabs";
import type { MetricsBarbers, MetricsBusiness } from "@/features/metrics/types";
import { conditionRequest } from "~/customers/useCustomerList";
import { renderVaho } from "~/test/render";

import { MetricsScreen, weekText } from "./MetricsScreen";
import { alertFrom, topicFrom, type AlertStatus } from "./metricsRoutes";
import { MetricsTopicScreen } from "./MetricsTopicScreen";
import { useMetricsView } from "./metricsView";
import { appointmentsOf } from "./periodAppointments";
import { changeOf } from "./useMetricsFormat";

const query = (over: object = {}) => ({ data: undefined, error: null, isPlaceholderData: false, dataUpdatedAt: 0, refetch: jest.fn(), ...over });
let mockRole = "owner";
let mockMember: null | undefined;
let mockBusiness: object = query();
let mockBarbers: object = query();
const mockAsked = jest.fn();
jest.mock("~/data/goal", () => ({ useMonthGoal: () => ({ data: undefined, error: null, refetch: jest.fn() }) }));
jest.mock("~/data/metrics", () => ({
  useBusinessMetrics: (params: object) => {
    mockAsked(params);
    return mockBusiness;
  },
  useBarbersMetrics: () => mockBarbers,
  useCustomersMetrics: () => query(),
  useMarketingMetrics: () => query(),
  useInsightsMetrics: () => query(),
  useWeekReport: () => query(),
  useMonthIncome: () => query(),
}));
jest.mock("~/session/SessionProvider", () => {
  const { buildAccess } = jest.requireActual("@/features/access/access");
  return {
    useSession: () => {
      const access = buildAccess({ role: mockRole, member: mockMember });
      return { status: "authenticated", scopeKey: mockRole, branch: { id: "ma", name: "Centro", currency: "USD" }, branches: [{ id: "ma", name: "Centro" }, { id: "nt", name: "Norte" }], access };
    },
  };
});

const compared = (value: number, previous = 0) => ({ value, previous });
const business = (sales: number): MetricsBusiness =>
  ({
    period: { granularity: "month", from: "2026-12-01", to: "2026-12-31" },
    barbers: [{ id: "b1", name: "Andrés Gil" }],
    kpis: { sales: compared(sales, 800), transactions: compared(20, 10), averageTicket: compared(50, 40), cancellationRate: compared(30, 20), tipsAmount: 0, tipsRate: compared(0), refunds: { amount: 0, rate: 0 }, discounts: { amount: 0, rate: 0 } },
    trend: [{ label: "1", sales: 400, appointments: 8 }, { label: "2", sales: 600, appointments: 12 }],
    income: [],
    appointments: { total: 24, clients: 20, byStatus: [{ id: "completed", count: 18 }, { id: "noShow", count: 6 }], byMethod: [], byHour: [], byDaypart: [] },
    payments: [],
    services: [{ id: "s1", name: "Corte clásico", count: 12, amount: 480 }],
    products: [],
  }) as unknown as MetricsBusiness;
const barbers = { period: {}, kpis: { totalNet: compared(900, 1000), loyalty: compared(70), avgOccupancy: compared(31), avgTicket: compared(40) }, barbers: [{ id: "b1", name: "Andrés Gil", net: 900, services: 30, occupancy: 31, cancellationRate: 5, tipsRate: 8 }] } as unknown as MetricsBarbers;

beforeEach(() => {
  mockRole = "owner";
  mockMember = undefined;
  jest.mocked(useLocalSearchParams).mockReturnValue({ tema: "barberos" });
  mockBusiness = query({ data: business(1000) });
  mockBarbers = query({ data: barbers });
  mockAsked.mockClear();
});

test("la venta va primero, con cuánto cambió", async () => {
  await renderVaho(<MetricsScreen />);
  expect(screen.getByText(/1\.000/)).toBeTruthy();
  expect(screen.getByLabelText(/^Ventas, .*\+25 %/)).toBeTruthy();
  expect(screen.getByText("Corte clásico")).toBeTruthy();
});

test("recepción no ve las métricas", async () => {
  mockRole = "recepcion";
  await renderVaho(<MetricsScreen />);
  expect(screen.getByText(/Las métricas las ven/)).toBeTruthy();
  expect(mockAsked).not.toHaveBeenCalled();
});

test.each([
  { role: "barbero-comision", member: "team-04" },
  { role: "barbero-renta", member: "team-30" },
])("$role pide solo lo suyo y no ve los temas del dueño", async ({ role, member }) => {
  mockRole = role;
  await renderVaho(<MetricsScreen />);
  expect(mockAsked).toHaveBeenCalledWith(expect.objectContaining({ barberId: member, branchId: "ma" }));
  expect(screen.getByRole("button", { name: /^Tu trabajo/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Sugerencias/ })).toBeNull();
});

test("un barbero sin ficha de equipo no ve las cifras de nadie", async () => {
  mockRole = "barbero-comision";
  mockMember = null;
  await renderVaho(<MetricsScreen />);
  expect(mockAsked).toHaveBeenCalledWith(expect.objectContaining({ barberId: NO_MEMBER }));
});

test("si no cargó, se dice y se reintenta", async () => {
  const refetch = jest.fn();
  mockBusiness = query({ error: new Error("x"), refetch });
  await renderVaho(<MetricsScreen />);
  await fireEvent.press(screen.getByRole("button", { name: /Reintentar|Intentar/ }));
  expect(refetch).toHaveBeenCalled();
});

test("un periodo sin ventas lo dice en vez de pintar gráficas en cero", async () => {
  mockBusiness = query({ data: business(0) });
  await renderVaho(<MetricsScreen />);
  expect(screen.getByText("Sin datos en este periodo")).toBeTruthy();
  expect(screen.queryByText("Cómo se pagó")).toBeNull();
});

test("el periodo elegido vale en todas las pantallas de Métricas", async () => {
  const { result } = await renderHook(() => useMetricsView());
  await act(async () => result.current.setGranularity("week"));
  await renderVaho(<MetricsScreen />);
  expect(mockAsked).toHaveBeenLastCalledWith(expect.objectContaining({ granularity: "week" }));
  await act(async () => result.current.setGranularity("month"));
});

test("un tema que no es de su rol no se abre por su dirección", async () => {
  mockRole = "barbero-comision";
  jest.mocked(useLocalSearchParams).mockReturnValue({ tema: "sugerencias" });
  await renderVaho(<MetricsTopicScreen />);
  expect(screen.getByText(/lo ven el dueño y la administración/)).toBeTruthy();
});

test("en Barberos cada fila lleva su cifra", async () => {
  await renderVaho(<MetricsTopicScreen />);
  expect(screen.getByRole("button", { name: /Andrés Gil/ })).toBeTruthy();
  expect(screen.getByText("Neto del equipo")).toBeTruthy();
});

test("la comparación: en porcentaje, en puntos y sin nada con qué comparar", () => {
  expect(changeOf({ value: 90, previous: 100 })).toEqual({ delta: -10, deltaLabel: "−10 %" });
  expect(changeOf({ value: 12.5, previous: 10 }, "points").deltaLabel).toBe("+2,5 pp");
  expect(changeOf({ value: 5, previous: 0 })).toEqual({});
});

test("la semana en palabras dice si se vendió más o menos", () => {
  const week = { revenue: 90, revenuePrev: 100, services: 1 } as Parameters<typeof weekText>[0];
  expect(weekText(week, String)).toBe("Vendiste 90 en 1 servicio, un 10 % menos que la semana anterior.");
  expect(weekText({ ...week, revenuePrev: 0 }, String)).toBe("Vendiste 90 en 1 servicio.");
});

test("los enlaces: un tema desconocido no abre nada y Clientes llega filtrado", () => {
  expect(topicFrom("marketing")).toBe("marketing");
  expect(topicFrom("otra")).toBeNull();
  expect(conditionRequest("lost", "1")).toEqual({ condition: "lost", id: "1" });
  expect(conditionRequest("inventada", "2")).toEqual({ condition: null, id: "2" });
  expect(conditionRequest("lost", undefined)).toBeNull();
});

describe("las citas detrás de un aviso", () => {
  const now = new Date("2026-12-22T12:00:00");
  const cita = (id: string, status: string, start: string, barberId = "b1") => ({ id, status, start, barberId }) as unknown as Appointment;
  const items = [
    cita("manana", "scheduled", "2026-12-23T10:00:00"),
    cita("ayer", "seated", "2026-12-21T10:00:00"),
    cita("hoy", "arrived", "2026-12-22T09:00:00", "b2"),
    cita("falto", "no_show", "2026-12-20T09:00:00"),
    cita("cobrada", "paid", "2026-12-20T09:00:00"),
    cita("cancelada", "cancelled", "2026-12-20T09:00:00"),
  ];
  const ids = (status: AlertStatus, barberId = "all") => appointmentsOf(items, status, barberId, now).map(({ id }) => id);

  test("cada aviso trae las suyas, lo que ya pasó primero", () => {
    expect(ids("pendingCollection")).toEqual(["hoy", "ayer", "manana"]);
    expect(ids("noShow")).toEqual(["falto"]);
    expect(ids("cancelled")).toEqual(["cancelada"]);
  });

  test("con un barbero puesto, solo las de él", () => {
    expect(ids("pendingCollection", "b1")).toEqual(["ayer", "manana"]);
  });

  test("la dirección dice qué aviso; una que no existe abre lo que falta por cobrar", () => {
    expect(alertFrom("canceladas")).toBe("cancelled");
    expect(alertFrom("otra")).toBe("pendingCollection");
  });

  test("el aviso abre su lista, no la agenda", async () => {
    await renderVaho(<MetricsScreen />);
    await fireEvent.press(screen.getByRole("button", { name: /Inasistencias/ }));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/mas/metricas/citas", params: { estado: "inasistencias" } });
  });
});
