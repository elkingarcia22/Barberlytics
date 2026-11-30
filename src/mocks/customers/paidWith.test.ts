import { describe, expect, test } from "vitest";
import type { MockPayment } from "../calendar/seed";
import { paidWithOf } from "./visitLedger";
import { paidMeansOf } from "@/features/customers2/visitKeys";

const payment = (extra: Partial<MockPayment>): MockPayment => ({ method: "cash", total: 40, ...extra }) as MockPayment;

describe("con qué pagó una visita", () => {
  test("lo suyo, la tarjeta de regalo y lo pagado en línea van aparte y el resto con la forma elegida", () => {
    const parts = paidWithOf(payment({ method: "card", prepaid: 5, gift: { code: "G1", amount: 10 }, wallet: { credit: 4, package: { id: "p", name: "Paquete", amount: 6 } } } as Partial<MockPayment>));
    expect(parts).toEqual([
      { means: "online", amount: 5 },
      { means: "gift", amount: 10 },
      { means: "credit", amount: 4 },
      { means: "package", amount: 6 },
      { means: "card", amount: 15 },
    ]);
  });

  test("un pago dividido cuenta efectivo y tarjeta", () => {
    expect(paidWithOf(payment({ method: "mixed", split: { cash: 15, card: 25 } } as Partial<MockPayment>)).map((part) => part.means)).toEqual(["cash", "card"]);
  });

  test("sin desglose, la ficha cae a la forma de pago", () => {
    expect(paidMeansOf({ paidWith: [], method: "mixed" })).toEqual(["cash", "card"]);
    expect(paidMeansOf({ paidWith: [{ means: "gift", amount: 3 }, { means: "gift", amount: 2 }], method: "cash" })).toEqual(["gift"]);
  });
});
