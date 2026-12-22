import { describe, expect, test } from "vitest";
import { pageHash, parseHash, routeToHash } from "./router";

describe("parseHash", () => {
  test("empty or root hashes go home", () => {
    expect(parseHash("")).toEqual({ kind: "home" });
    expect(parseHash("#/")).toEqual({ kind: "home" });
    expect(parseHash("#")).toEqual({ kind: "home" });
  });

  test("reads foundation, component and group routes", () => {
    expect(parseHash("#/foundations/colors")).toEqual({ kind: "foundation", id: "colors" });
    expect(parseHash("#/guides/botones")).toEqual({ kind: "guide", id: "botones" });
    expect(parseHash("#/components/button")).toEqual({ kind: "component", id: "button" });
    expect(parseHash("#/group/ui")).toEqual({ kind: "group", id: "ui" });
  });

  test("reads the section a link points to", () => {
    expect(parseHash("#/foundations/motion/curvas")).toEqual({ kind: "foundation", id: "motion", section: "curvas" });
    expect(parseHash("#/components/button/anatomia")).toEqual({ kind: "component", id: "button", section: "anatomia" });
  });

  test("unknown sections fall back to home", () => {
    expect(parseHash("#/nope/x")).toEqual({ kind: "home" });
    expect(parseHash("#/components")).toEqual({ kind: "home" });
  });
});

describe("routeToHash", () => {
  test("round-trips every route kind", () => {
    for (const hash of ["#/", "#/foundations/motion", "#/guides/como-usar", "#/components/badge", "#/components/badge/estados", "#/group/forms"]) {
      expect(routeToHash(parseHash(hash))).toBe(hash);
    }
  });
});

describe("pageHash", () => {
  test("drops the section so moving inside a page is not a page change", () => {
    expect(pageHash(parseHash("#/foundations/motion/curvas"))).toBe("#/foundations/motion");
    expect(pageHash(parseHash("#/"))).toBe("#/");
  });
});
