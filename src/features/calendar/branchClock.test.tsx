import { act, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useLocale, FormatProvider } from "@/i18n";
import { formatClock } from "@/components/scheduling";
import { renderWithProviders } from "@/test/render";
import { periodLabel } from "./calendarPeriod";
import { weekStartOf } from "./weekModel";
import { calendarLocale } from "@/components/date/calendarLocale";
import { useDayRollover } from "./useDayRollover";
import { BranchClockLabel } from "./BranchClockLabel";

const NOON = new Date(2026, 8, 23, 15, 5);

function Hour() {
  const { current } = useLocale();
  return <span>{formatClock(NOON, current.intl)}</span>;
}

describe("la hora y la semana del negocio", () => {
  test("con 24 h todas las horas cambian; con 12 h queda la del idioma", () => {
    const { rerender } = renderWithProviders(<FormatProvider timeFormat="24h"><Hour /></FormatProvider>);
    expect(screen.getByText("15:05")).toBeInTheDocument();
    rerender(<FormatProvider timeFormat="12h"><Hour /></FormatProvider>);
    expect(screen.getByText(/3:05\sp/)).toBeInTheDocument();
  });

  test("la semana empieza donde dice el negocio", () => {
    expect(weekStartOf(NOON).getDate()).toBe(21);
    expect(weekStartOf(NOON, 0).getDate()).toBe(20);
    expect(periodLabel(NOON, "week", calendarLocale("es"), 0)).toMatch(/^20 sep/);
  });

  test("la sede sin zona lo avisa; con zona dice cuál es", () => {
    const { rerender } = renderWithProviders(<BranchClockLabel clock={{ now: NOON, timeZone: null, missingZone: true, differs: false }} />);
    expect(screen.getByTestId("calendar-branch-clock")).toHaveTextContent("Sin zona horaria");
    rerender(<BranchClockLabel clock={{ now: NOON, timeZone: "America/Denver", missingZone: false, differs: true }} />);
    expect(screen.getByTestId("calendar-branch-clock")).toHaveTextContent(/3:05/);
  });
});

describe("cambio de día", () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["setTimeout"] }));
  afterEach(() => void vi.useRealTimers());

  const run = (dateKey: string, place = "ma") => {
    const setDate = vi.fn();
    const { rerender } = renderHook(({ today, where, key }) => useDayRollover(where, today, { dateKey: key, setDate }), { initialProps: { today: "2026-09-23", where: "ma", key: dateKey } });
    act(() => rerender({ today: "2026-09-24", where: place, key: dateKey }));
    return setDate;
  };

  test("quien miraba hoy pasa al nuevo día; quien miraba otro, no", () => {
    expect(run("2026-09-23")).toHaveBeenCalledTimes(1);
    expect(run("2026-09-30")).not.toHaveBeenCalled();
  });

  test("cambiar de sede no cuenta como medianoche", () => {
    expect(run("2026-09-23", "ut")).not.toHaveBeenCalled();
  });
});
