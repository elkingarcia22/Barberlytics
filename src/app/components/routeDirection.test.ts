import { describe, expect, it } from "vitest";
import { routeDirection } from "./routeDirection";

const list = { pathname: "/clientes/lista", depth: 0 };
const profile = { pathname: "/clientes/12", depth: 1 };

describe("routeDirection", () => {
  it("goes forward into a record and back to its module", () => {
    expect(routeDirection(list, profile)).toBe("forward");
    expect(routeDirection(profile, list)).toBe("back");
  });

  it("does not slide between tabs, modules or records", () => {
    expect(routeDirection(list, { pathname: "/clientes/seguimiento", depth: 0 })).toBeNull();
    expect(routeDirection(profile, { pathname: "/calendario", depth: 0 })).toBeNull();
    expect(routeDirection(profile, { pathname: "/clientes/13", depth: 1 })).toBeNull();
  });
});
