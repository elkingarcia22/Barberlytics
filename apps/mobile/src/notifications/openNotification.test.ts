import { router } from "expo-router";
import { Linking } from "react-native";

import { buildAccess } from "@/features/access/access";

import { notificationTarget, openNotification } from "./openNotification";

const owner = buildAccess({ role: "owner" });
const barber = buildAccess({ role: "barbero-comision" });

beforeEach(() => jest.clearAllMocks());

test("la cita de un aviso se abre con su día", () => {
  const push = jest.spyOn(router, "push").mockImplementation(() => undefined);
  notificationTarget("/calendario?fecha=2026-12-29&cita=a-1", owner)?.();
  expect(push).toHaveBeenCalledWith({ pathname: "/agenda/[id]", params: { id: "a-1", fecha: "2026-12-29" } });
});

test("el cliente de un aviso se abre en la pestaña de quien mira", () => {
  const push = jest.spyOn(router, "push").mockImplementation(() => undefined);
  notificationTarget("/clientes/c-1", owner)?.();
  notificationTarget("/clientes/c-1", barber)?.();
  expect(push.mock.calls.map(([to]) => (to as unknown as { pathname: string }).pathname)).toEqual(["/clientes/[id]", "/cartera/[id]"]);
});

test.each(["/nomina?fecha=2026-12-01", "/productos?vista=existencias", "/gastos?vista=por-pagar"])("%s no tiene pantalla en la app: no se abre dentro", (href) => {
  expect(notificationTarget(href, owner)).toBeNull();
});

test("lo que solo está en la web no cierra la bandeja", () => {
  jest.spyOn(Linking, "openURL").mockResolvedValue();
  const dismiss = jest.spyOn(router, "dismissAll").mockImplementation(() => undefined);
  openNotification("/nomina", "Nómina por aprobar", owner);
  expect(dismiss).not.toHaveBeenCalled();
});
