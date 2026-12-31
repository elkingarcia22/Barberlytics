import { describe, expect, test } from "vitest";
import { guessColumns, rowFrom, toIsoDate } from "./importColumns";

describe("importar clientes: columnas", () => {
  test("adivina las columnas en español y junta nombre y apellido", () => {
    const map = guessColumns(["Nombres", "Apellidos", "Teléfono", "Correo electrónico", "Cumpleaños"]);
    expect(map).toEqual({ firstName: 0, lastName: 1, phone: 2, email: 3, birthDate: 4 });
    expect(rowFrom(["Juan", "Pérez", "300 123 4567", "J@x.com", "15/03/1990"], map)).toEqual({ name: "Juan Pérez", phone: "300 123 4567", email: "j@x.com", birthDate: "1990-03-15", note: "" });
  });

  test("«Nombre» junto a «Apellido» no pierde el apellido", () => {
    const map = guessColumns(["Nombre", "Apellido", "Celular"]);
    expect(rowFrom(["Juan", "Pérez", "3001234567"], map).name).toBe("Juan Pérez");
  });

  test("junta segundo nombre y segundo apellido", () => {
    const map = guessColumns(["Primer nombre", "Segundo nombre", "Apellido", "Segundo apellido", "Celular"]);
    expect(rowFrom(["Juan", "", "Pérez", "Gómez", "3001234567"], map).name).toBe("Juan Pérez Gómez");
  });

  test("con el nombre completo no usa las partes sueltas", () => {
    const map = guessColumns(["Nombre completo", "Celular", "Segundo nombre"]);
    expect(rowFrom(["Juan Pérez", "3001234567", "Carlos"], map).name).toBe("Juan Pérez");
  });

  test("entiende fechas en orden de EE. UU. cuando el día no cabe como mes, y deja a la vista la que no entiende", () => {
    expect(toIsoDate("03/25/1988")).toBe("1988-03-25");
    expect(toIsoDate("no sé")).toBe("");
    expect(rowFrom(["no sé"], { birthDate: 0 }).birthDate).toBe("no sé");
  });
});
