import { describe, expect, it } from "vitest";
import { DEV_LATENCY_CAP_MS, latencyCap, mockLatency } from "./latency";

describe("latencyCap", () => {
  it("recorta la espera en desarrollo", () => {
    expect(latencyCap({ DEV: true, MODE: "development" })).toBe(DEV_LATENCY_CAP_MS);
  });

  it("respeta la espera declarada en pruebas y en la versión compilada", () => {
    expect(latencyCap({ DEV: true, MODE: "test" })).toBeNull();
    expect(latencyCap({ DEV: false, MODE: "production" })).toBeNull();
  });

  it("la variable manda sobre el modo", () => {
    expect(latencyCap({ DEV: true, MODE: "development", VITE_MOCK_LATENCY_MS: "0" })).toBe(0);
    expect(latencyCap({ DEV: false, MODE: "production", VITE_MOCK_LATENCY_MS: "300" })).toBe(300);
  });

  it("ignora un valor que no es un número de milisegundos", () => {
    expect(latencyCap({ DEV: true, VITE_MOCK_LATENCY_MS: "rápido" })).toBe(DEV_LATENCY_CAP_MS);
    expect(latencyCap({ DEV: false, VITE_MOCK_LATENCY_MS: "-5" })).toBeNull();
  });
});

describe("mockLatency", () => {
  it("en pruebas devuelve la espera declarada", () => {
    expect(mockLatency(250)).toBe(250);
  });
});
