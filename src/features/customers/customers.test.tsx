import { describe, expect, test } from "vitest";
import { buildAccess } from "@/features/access";
import { customerPermissions, isOwnCustomer } from "./customerAccess";
import { daysToBirthday, formatAgo, maskPhone } from "./customersUtils";
import { customerInputSchema, splitName, type Customer } from "./types";

/**
 * Las ayudas de clientes que siguen vivas (las usan la lista, la ficha y las demás pantallas). Las pantallas se
 * prueban en `features/customers2`, que es el módulo de clientes.
 */

function customer(draft: Partial<Customer> = {}): Customer {
  return { id: "c1", name: "Marcela Gómez", phone: "+57 3001234567", email: "marcela@correo.com", branchId: "ma", segment: "frequent", blocked: false, ltv: 400, visits: 8, cancellations: 0, noShows: 0, lastVisitAt: "2026-09-20T10:00:00.000Z", visitEveryDays: 14, preferredBarber: null, preferredBarberId: null, barberIds: [], birthDate: null, createdAt: "2026-01-01T10:00:00.000Z", medicalNotes: 0, tags: [], source: null, ...draft };
}

describe("ayudas de clientes", () => {
  test("el celular se enseña a medias: prefijo y los cuatro últimos", () => {
    expect(maskPhone("+57 3001234567")).toBe("+57 ••• ••4567");
    expect(maskPhone("+573001234567")).toBe("+57 ••• ••4567");
    expect(maskPhone("123")).toBe("123");
  });

  test("el cumpleaños cuenta los días hasta el próximo, no hasta el de este año", () => {
    const now = new Date(2026, 9, 1);
    expect(daysToBirthday("1990-10-04", now)).toBe(3);
    expect(daysToBirthday("1990-10-01", now)).toBe(0);
    expect(daysToBirthday("1990-09-30", now)).toBe(364);
    expect(daysToBirthday(null, now)).toBeNull();
  });

  test("«hace…» sube de unidad para que el número se lea", () => {
    const now = new Date("2026-10-01T12:00:00.000Z");
    const format = (value: number, unit: Intl.RelativeTimeFormatUnit) => `${value} ${unit}`;
    expect(formatAgo("2026-09-28T12:00:00.000Z", format, now)).toBe("-3 day");
    expect(formatAgo("2026-09-01T12:00:00.000Z", format, now)).toBe("-4 week");
    expect(formatAgo("2026-04-01T12:00:00.000Z", format, now)).toBe("-6 month");
  });

  test("el nombre se parte en nombre y apellidos para editar", () => {
    expect(splitName("Marcela Gómez Ruiz")).toEqual({ firstName: "Marcela", lastName: "Gómez Ruiz" });
  });

  test("el formulario exige nombre, apellido, celular y correo", () => {
    const result = customerInputSchema.safeParse({ firstName: "", lastName: "", phone: "+57", email: "x", country: "", state: "", city: "", address: "", zipcode: "", birthDate: "", onlineOnly: false });
    expect(result.success).toBe(false);
    const fields = result.success ? [] : result.error.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["firstName", "lastName", "phone", "email"]));
  });
});

describe("clientes según el rol", () => {
  const ANDRES = "team-04";

  test("un cliente es suyo si lo prefiere o tiene cita con él en el último año", () => {
    expect(isOwnCustomer(customer({ preferredBarberId: ANDRES }), ANDRES)).toBe(true);
    expect(isOwnCustomer(customer({ barberIds: ["team-05", ANDRES] }), ANDRES)).toBe(true);
    expect(isOwnCustomer(customer({ preferredBarberId: "team-05", barberIds: ["team-05"] }), ANDRES)).toBe(false);
  });

  test("sin información del cliente no hay contacto; recepción no ve cifras", () => {
    const barber = customerPermissions(buildAccess({ role: "barbero-comision" }));
    const desk = customerPermissions(buildAccess({ role: "recepcion" }));
    expect(barber).toMatchObject({ scope: "own", showContact: false, showMoney: true, canExport: false });
    expect(desk).toMatchObject({ scope: "all", showContact: true, showMoney: false, canDelete: false });
  });
});
