import { describe, expect, test } from "vitest";
import { guessDateOrder, guessSalesColumns, readMethod, readMoment, readMoney, salesRowFrom } from "./salesColumns";

describe("columnas de una importación de ventas", () => {
  test("reconoce las cabeceras en español y en inglés, y «Total» gana sobre «Precio»", () => {
    expect(guessSalesColumns(["Fecha", "Precio", "TOTAL", "Teléfono", "Cliente"])).toEqual({ date: 0, total: 2, phone: 3, customerName: 4 });
    expect(guessSalesColumns(["Sale Date", "Amount", "Client Phone", "Staff", "Payment Method", "Invoice #"])).toEqual({ date: 0, total: 1, phone: 2, barber: 3, paymentMethod: 4, externalId: 5 });
  });

  test("una fila corta deja vacío lo que no trae", () => {
    expect(salesRowFrom(["2026-03-01"], { date: 0, total: 1 })).toMatchObject({ date: "2026-03-01", total: "", phone: "" });
  });
});

describe("fechas del archivo", () => {
  test("lee día y hora en los formatos corrientes", () => {
    expect(readMoment("2026-03-09T14:30", "dmy")).toEqual({ day: "2026-03-09", time: "14:30" });
    expect(readMoment("09/03/2026 2:30 p. m.", "dmy")).toEqual({ day: "2026-03-09", time: "14:30" });
    expect(readMoment("3/9/26 12:05 AM", "mdy")).toEqual({ day: "2026-03-09", time: "00:05" });
    expect(readMoment("09/03/2026", "dmy")).toEqual({ day: "2026-03-09", time: null });
  });

  test("lo que no existe o no se entiende no se corre a otro día", () => {
    expect(readMoment("31/02/2026", "dmy")).toBeNull();
    expect(readMoment("ayer", "dmy")).toBeNull();
    expect(readMoment("", "dmy")).toBeNull();
  });

  test("un valor mayor de 12 dice el orden de todo el archivo; sin él manda el país", () => {
    expect(guessDateOrder(["03/04/2026", "25/04/2026"], "mdy")).toBe("dmy");
    expect(guessDateOrder(["03/04/2026", "04/25/2026"], "dmy")).toBe("mdy");
    expect(guessDateOrder(["03/04/2026"], "mdy")).toBe("mdy");
  });
});

describe("montos y métodos del archivo", () => {
  test.each([
    ["$1.234,56", 1234.56],
    ["1,234.56", 1234.56],
    ["45.000", 45_000],
    ["45.5", 45.5],
    ["45,00", 45],
    ["1.234.567", 1_234_567],
    ["0", 0],
    ["-20", -20],
    ["(20.00)", -20],
  ])("%s", (text, amount) => expect(readMoney(text)).toBe(amount));

  test("sin cifras no hay monto", () => {
    expect(readMoney("gratis")).toBeNull();
    expect(readMoney("")).toBeNull();
  });

  test("un método que no se reconoce no se inventa", () => {
    expect(readMethod("Tarjeta de crédito")).toBe("card");
    expect(readMethod("CASH")).toBe("cash");
    expect(readMethod("Cash App")).toBe("transfer");
    expect(readMethod("Bono")).toBeNull();
  });
});
