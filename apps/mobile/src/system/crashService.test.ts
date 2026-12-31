import * as Sentry from "@sentry/react-native";

import { reportCrash, setCrashReporter } from "./crashReport";
import { cleanEvent, connectCrashService } from "./crashService";

jest.mock("@sentry/react-native", () => ({ init: jest.fn(), captureException: jest.fn() }));

const DSN = "https://clave@sentry.example/1";

beforeEach(() => jest.clearAllMocks());
afterEach(() => setCrashReporter(null));

test("sin clave, o mientras se desarrolla, no se conecta", () => {
  connectCrashService("", false);
  connectCrashService(DSN, true);
  expect(Sentry.init).not.toHaveBeenCalled();
});

test("envía el fallo de una pantalla y no repite los que Sentry ya recoge", () => {
  connectCrashService(DSN, false);
  expect(Sentry.init).toHaveBeenCalledWith(expect.objectContaining({ dsn: DSN, sendDefaultPii: false, maxBreadcrumbs: 0, beforeSend: cleanEvent }));
  reportCrash(new Error("fuera"), { source: "global" });
  expect(Sentry.captureException).not.toHaveBeenCalled();
  reportCrash(new TypeError("Falló con 300 123 4567"), { source: "screen" });
  expect(Sentry.captureException).toHaveBeenCalledWith(expect.objectContaining({ name: "TypeError", message: "Falló con [número]" }), { tags: { source: "screen" } });
});

test("lo que sale no dice quién usa la app ni qué cliente era", () => {
  const sent = cleanEvent({
    type: undefined,
    user: { id: "u1" },
    request: { url: "/clientes/3001234567" },
    extra: { cliente: "Ana" },
    breadcrumbs: [{ message: "Ana Gómez" }],
    contexts: { device: { name: "iPhone de Camilo", model: "iPhone 17" } },
    exception: { values: [{ type: "Error", value: "Sin saldo para ana@correo.co" }] },
  });
  expect(JSON.stringify(sent)).not.toMatch(/u1|300123|Ana|Camilo|ana@/);
  expect(sent.contexts?.device).toEqual({ model: "iPhone 17" });
  expect(sent.exception?.values?.[0].value).toBe("Sin saldo para [correo]");
});
