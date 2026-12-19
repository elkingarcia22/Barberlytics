import * as React from "react";
import { describe, expect, test, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useServerList, type ListRequest } from "./useServerList";

const ALL = Array.from({ length: 5 }, (_, index) => ({ id: `${index}`, name: `Cliente ${index}` }));

function setup(fetchPage = vi.fn(serve)) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return { fetchPage, ...renderHook(() => useServerList({ queryKey: ["clientes"], fetchPage, pageSize: 2, initialSort: "name" }), { wrapper }) };
}

async function serve({ page, pageSize, search }: ListRequest) {
  const found = ALL.filter((row) => row.name.includes(search));
  return { items: found.slice((page - 1) * pageSize, page * pageSize), meta: { page, pageSize, total: found.length, totalPages: Math.ceil(found.length / pageSize) } };
}

describe("useServerList", () => {
  test("pide el primer tramo con los nombres del contrato y suma los siguientes", async () => {
    const { result, fetchPage } = setup();
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    expect(fetchPage.mock.calls[0]?.[0]).toEqual({ page: 1, pageSize: 2, search: "", sort: "name" });
    expect(result.current.server).toMatchObject({ total: 5, hasMore: true });
    act(() => result.current.server.onLoadMore());
    await waitFor(() => expect(result.current.rows).toHaveLength(4));
    act(() => result.current.server.onLoadMore());
    await waitFor(() => expect(result.current.rows).toHaveLength(5));
    expect(result.current.server.hasMore).toBe(false);
  });

  test("buscar espera a que se deje de escribir y vuelve al primer tramo", async () => {
    const { result, fetchPage } = setup();
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    const before = result.current.server.resetKey;
    act(() => result.current.server.onSearchChange("Cliente"));
    act(() => result.current.server.onSearchChange("Cliente 3"));
    await waitFor(() => expect(result.current.rows).toEqual([ALL[3]]));
    expect(fetchPage).toHaveBeenCalledTimes(2);
    expect(result.current.server.resetKey).not.toBe(before);
  });

  test("cambiar el orden se lo pide al servidor", async () => {
    const { result, fetchPage } = setup();
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    act(() => result.current.setSort("-name"));
    await waitFor(() => expect(fetchPage.mock.lastCall?.[0]).toMatchObject({ page: 1, sort: "-name" }));
  });

  test("si falla un tramo conserva lo que había y lo dice aparte", async () => {
    const { result } = setup(vi.fn((request: ListRequest) => (request.page === 1 ? serve(request) : Promise.reject(new Error("caído")))));
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    act(() => result.current.server.onLoadMore());
    await waitFor(() => expect(result.current.server.loadError).toBe(true));
    expect(result.current.rows).toHaveLength(2);
    expect(result.current.isError).toBe(false);
  });
});
