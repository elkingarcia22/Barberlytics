import { act, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { afterEach, describe, expect, test, vi } from "vitest";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/errors";
import { agendaLive, isStruggling, keepStale, OUTAGE_ALERT_MS, REFRESH_MS, RETRY_REFRESH_MS } from "./agendaLive";
import { ConnectionNotice } from "./ConnectionNotice";
import { useAgendaOffline } from "./useAgendaOffline";
import { calendarKeys } from "./queries";

const network = new ApiError({ status: 0, code: "network", message: "Sin red" });
const denied = new ApiError({ status: 403, code: "forbidden", message: "No" });
const healthy = { status: "success", error: null, fetchFailureCount: 0, fetchFailureReason: null, fetchStatus: "idle" } as const;

describe("agendaLive", () => {
  test("pide cada minuto y, si falla, cada cinco segundos", () => {
    expect(agendaLive.refetchInterval({ state: healthy })).toBe(REFRESH_MS);
    expect(agendaLive.refetchInterval({ state: { ...healthy, status: "error", error: network } })).toBe(RETRY_REFRESH_MS);
  });

  test("un 403 es una respuesta, no un corte; sin red sí lo es", () => {
    expect(isStruggling({ ...healthy, status: "error", error: denied })).toBe(false);
    expect(isStruggling({ ...healthy, fetchFailureCount: 1, fetchFailureReason: network })).toBe(true);
    expect(isStruggling({ ...healthy, fetchStatus: "paused" })).toBe(true);
  });
});

describe("aviso de conexión", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("con un corte se conserva la agenda, se avisa en voz baja, y en voz alta una vez a los dos minutos", async () => {
    vi.useFakeTimers();
    const warning = vi.spyOn(toast, "warning").mockReturnValue("id");
    let isDown = false;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    function Agenda() {
      const query = keepStale(useQuery({ ...agendaLive, queryKey: calendarKeys.day("ma", "2026-12-28"), queryFn: async () => (isDown ? Promise.reject(network) : "3 citas") }));
      return (
        <>
          <ConnectionNotice offline={useAgendaOffline()} />
          <p>{query.isError ? "error" : query.data}</p>
        </>
      );
    }
    render(
      <QueryClientProvider client={client}>
        <Agenda />
      </QueryClientProvider>
    );
    const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
    await wait(10);
    expect(screen.getByText("3 citas")).toBeInTheDocument();
    expect(screen.queryByTestId("calendar-offline")).not.toBeInTheDocument();

    isDown = true;
    await wait(REFRESH_MS + 10);
    expect(screen.getByTestId("calendar-offline")).toHaveAttribute("role", "status");
    expect(screen.getByText("3 citas")).toBeInTheDocument();
    expect(warning).not.toHaveBeenCalled();
    await wait(OUTAGE_ALERT_MS * 2);
    expect(warning).toHaveBeenCalledTimes(1);

    isDown = false;
    await wait(RETRY_REFRESH_MS + 10);
    expect(screen.queryByTestId("calendar-offline")).not.toBeInTheDocument();
  });
});
