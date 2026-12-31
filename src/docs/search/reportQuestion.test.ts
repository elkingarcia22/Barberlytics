import { beforeEach, expect, it, vi } from "vitest";

const fetchMock = vi.fn();
beforeEach(() => {
  vi.resetModules();
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
});
const load = async () => (await import("./reportQuestion")).reportQuestion;
const bodies = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string) as Record<string, string>);

it("quita los datos personales antes de que salgan y no repite", async () => {
  const report = await load();
  report({ query: "escribir a ana@correo.com", reason: "unanswered" });
  report({ query: "Escribir a ana@correo.com", reason: "unanswered" });
  expect(bodies().map(({ question }) => question)).toEqual(["escribir a [correo]"]);
});

it("sin la hoja configurada deja de insistir", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
  const report = await load();
  report({ query: "primera", reason: "unanswered" });
  await new Promise((resolve) => setTimeout(resolve));
  report({ query: "segunda", reason: "unanswered" });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
