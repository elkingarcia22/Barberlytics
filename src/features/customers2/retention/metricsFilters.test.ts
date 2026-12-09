import { describe, expect, test } from "vitest";
import { foldedCountOf, parseMetricsFilters, serverFiltersOf } from "./metricsFilters";

describe("filtros de Métricas", () => {
  test("lee la URL y descarta etapas y valores que no existen", () => {
    const filters = parseMetricsFilters(new URLSearchParams("barbero=b1&origen=instagram&etapa=nada&valor=high&servicio=Corte"));
    expect(filters).toEqual({ barber: "b1", source: "instagram", stage: null, service: "Corte", value: "high" });
  });

  test("un enlace viejo de «Los nuevos» (barberoInicial) sigue filtrando por barbero", () => {
    expect(parseMetricsFilters(new URLSearchParams("barberoInicial=b2")).barber).toBe("b2");
  });

  test("el número de «Filtros» no cuenta el barbero, que va a la vista", () => {
    expect(foldedCountOf({ barber: "b1", source: "online", stage: "vip", service: null, value: null })).toBe(2);
  });

  test("en «Los nuevos» barbero y servicio son los de la primera visita", () => {
    const filters = { barber: "b1", source: null, stage: "new", service: "Corte", value: "low" };
    expect(serverFiltersOf(filters, "nuevos")).toEqual({ primerBarbero: "b1", primerServicio: "Corte", etapa: "new", valor: "low" });
    expect(serverFiltersOf(filters, "hoy")).toEqual({ barbero: "b1", servicio: "Corte", etapa: "new", valor: "low" });
  });
});
