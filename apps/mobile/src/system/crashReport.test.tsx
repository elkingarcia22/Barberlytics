import { fireEvent, render, screen } from "@testing-library/react-native";

import { installCrashReporting, reportCrash, setCrashReporter, withoutPersonalData, type CrashReport } from "./crashReport";
import { ErrorScreen } from "./ErrorScreen";

jest.mock("expo-splash-screen", () => ({ hideAsync: jest.fn(() => Promise.resolve()) }));

const reports: CrashReport[] = [];

beforeEach(() => {
  reports.length = 0;
  setCrashReporter((report) => void reports.push(report));
});
afterEach(() => setCrashReporter(null));

describe("reporte de errores", () => {
  test("sale sin el correo ni el celular del cliente", () => {
    reportCrash(new Error("Sin saldo para ana@correo.co, 300 123 4567"), { source: "global" });
    expect(reports[0].message).toBe("Sin saldo para [correo], [número]");
    expect(reports[0].stack).not.toMatch(/ana@correo|300 123/);
    expect(withoutPersonalData("Faltan 3 citas de 12")).toBe("Faltan 3 citas de 12");
  });

  test("si el servicio de reporte falla, no causa otro error", () => {
    setCrashReporter(() => {
      throw new Error("sin red");
    });
    expect(() => reportCrash("algo", { source: "global" })).not.toThrow();
  });

  test("reporta lo que salta fuera de React y deja trabajar al manejador anterior", () => {
    const previous = jest.fn();
    let current: (error: unknown, fatal?: boolean) => void = previous;
    const scope = globalThis as unknown as { ErrorUtils: unknown };
    const original = scope.ErrorUtils;
    scope.ErrorUtils = { getGlobalHandler: () => current, setGlobalHandler: (next: typeof current) => void (current = next) };
    const uninstall = installCrashReporting();
    current(new Error("fuera"), true);
    expect(reports[0]).toMatchObject({ message: "fuera", source: "global", fatal: true });
    expect(previous).toHaveBeenCalledTimes(1);
    uninstall();
    expect(current).toBe(previous);
    scope.ErrorUtils = original;
  });
});

test("la pantalla de error se pinta sin la raíz de la app, reporta y deja reintentar", async () => {
  const retry = jest.fn(() => Promise.resolve());
  // Sin `renderVaho`: cuando esto sale, los proveedores de la raíz ya no están.
  await render(<ErrorScreen error={new Error("roto")} retry={retry} />);
  expect(screen.getByText("Algo falló y no pudimos abrir la app")).toBeTruthy();
  expect(reports[0]).toMatchObject({ message: "roto", source: "screen" });
  await fireEvent.press(screen.getByText("Intentar de nuevo"));
  expect(retry).toHaveBeenCalledTimes(1);
});
