import { describe, expect, test, vi } from "vitest";
import { buildUrl, createApiClient } from "./client";
import { ApiError } from "./errors";
import { z } from "zod";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("buildUrl", () => {
  test("joins base and path and drops empty query values", () => {
    expect(buildUrl("/api", "/users", { page: 2, search: "", status: undefined, active: false })).toBe("/api/users?page=2&active=false");
  });

  test("keeps absolute urls untouched", () => {
    expect(buildUrl("/api", "https://x.test/y")).toBe("https://x.test/y");
  });
});

describe("createApiClient", () => {
  test("sends the bearer token and parses JSON", async () => {
    const fetchImpl = vi.fn(async () => json({ ok: true }));
    const client = createApiClient({ baseUrl: "/api", auth: { getToken: () => "abc" }, fetchImpl });
    const result = await client.get<{ ok: boolean }>("/ping");
    expect(result).toEqual({ ok: true });
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer abc");
  });

  test("maps a 422 with fields into an ApiError with fieldErrors", async () => {
    const fetchImpl = vi.fn(async () => json({ code: "validation", message: "Revisa", fields: { email: ["Ya existe"] } }, 422));
    const client = createApiClient({ baseUrl: "/api", fetchImpl });
    const error = await client.post("/users", {}).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe("validation");
    expect((error as ApiError).fieldErrors).toEqual({ email: ["Ya existe"] });
  });

  test("a 401 notifies onUnauthorized", async () => {
    const onUnauthorized = vi.fn();
    const fetchImpl = vi.fn(async () => json({ message: "expired" }, 401));
    const client = createApiClient({ baseUrl: "/api", auth: { getToken: () => "old", onUnauthorized }, fetchImpl });
    await expect(client.get("/me")).rejects.toMatchObject({ code: "unauthorized" });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  test("a late 401 from the previous session does not close the new one", async () => {
    const onUnauthorized = vi.fn();
    let token = "old";
    const fetchImpl = vi.fn(async () => {
      token = "new";
      return json({ message: "expired" }, 401);
    });
    const client = createApiClient({ baseUrl: "/api", auth: { getToken: () => token, onUnauthorized }, fetchImpl });
    await expect(client.get("/me")).rejects.toMatchObject({ code: "unauthorized" });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  test("a network failure becomes code 'network'", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const client = createApiClient({ baseUrl: "/api", fetchImpl });
    await expect(client.get("/x")).rejects.toMatchObject({ code: "network", status: 0 });
  });

  test("a network failure reconnects the transport and retries once", async () => {
    // Arrange: falla la primera vez, responde la segunda
    const fetchImpl = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(json({ ok: true }));
    const recoverTransport = vi.fn(async () => true);
    const client = createApiClient({ baseUrl: "/api", fetchImpl, recoverTransport });
    // Act
    const result = await client.get("/x");
    // Assert
    expect(result).toEqual({ ok: true });
    expect(recoverTransport).toHaveBeenCalledTimes(1);
  });

  test("an html page instead of the api reconnects the transport, and only once", async () => {
    // Arrange: la petición se salta el backend simulado y llega la página de la app
    const html = () => new Response("<!doctype html>", { status: 200, headers: { "Content-Type": "text/html" } });
    const fetchImpl = vi.fn(async () => html());
    const recoverTransport = vi.fn(async () => true);
    const client = createApiClient({ baseUrl: "/api", fetchImpl, recoverTransport });
    // Act
    await client.get("/x");
    // Assert: un reintento, no un bucle
    expect(recoverTransport).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  test("a bare 404 (no json) reconnects the transport; a json 404 does not", async () => {
    // Arrange
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(json({ code: "not_found", message: "No existe" }, 404));
    const recoverTransport = vi.fn(async () => true);
    const client = createApiClient({ baseUrl: "/api", fetchImpl, recoverTransport });
    // Act / Assert: tras reconectar, el 404 de la API es de verdad
    await expect(client.get("/x")).rejects.toMatchObject({ code: "not_found" });
    expect(recoverTransport).toHaveBeenCalledTimes(1);
  });

  test("when the transport cannot be recovered the error stays 'network'", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    const client = createApiClient({ baseUrl: "/api", fetchImpl, recoverTransport: async () => false });
    await expect(client.get("/x")).rejects.toMatchObject({ code: "network" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  test("a response that fails the schema becomes 'invalid_response'", async () => {
    const fetchImpl = vi.fn(async () => json({ id: 1 }));
    const client = createApiClient({ baseUrl: "/api", fetchImpl });
    await expect(client.get("/x", { schema: z.object({ id: z.string() }) })).rejects.toMatchObject({ code: "invalid_response" });
  });

  test("204 resolves to undefined", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 204 }));
    const client = createApiClient({ baseUrl: "/api", fetchImpl });
    await expect(client.delete("/x/1")).resolves.toBeUndefined();
  });
});
