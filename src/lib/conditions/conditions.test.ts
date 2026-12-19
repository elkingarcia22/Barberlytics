import { describe, expect, test } from "vitest";
import { EMPTY_CONDITIONS, MAX_CONDITIONS, compactConditions, matchesConditions, parseConditions, readConditions, rulesOf, sameConditions, type ConditionDatum, type ConditionGroup, type ConditionRule } from "./conditions";

const TYPES = { stage: "select", tags: "select", visits: "number", name: "text" } as const;
const rule = (field: string, operator: ConditionRule["operator"], value: ConditionRule["value"] = null): ConditionRule => ({ field, operator, value });
const all = (...items: ConditionGroup["items"]): ConditionGroup => ({ match: "all", items });
const any = (...items: ConditionGroup["items"]): ConditionGroup => ({ match: "any", items });
const person: Record<string, ConditionDatum> = { stage: "vip", tags: ["cera mate", "niño"], visits: 5, name: "Andrés Gómez", rhythm: null };
const fits = (group: ConditionGroup) => matchesConditions(group, (field) => person[field]);

describe("matchesConditions", () => {
  test.each([
    [rule("stage", "is", ["vip", "repeat"]), true],
    [rule("stage", "isNot", ["vip"]), false],
    [rule("tags", "is", ["niño"]), true],
    [rule("tags", "isNot", ["barba"]), true],
    [rule("name", "contains", "andres"), true],
    [rule("name", "notContains", "gomez"), false],
    [rule("visits", "gte", 5), true],
    [rule("visits", "lte", 4), false],
    [rule("visits", "eq", 5), true],
    [rule("rhythm", "gte", 0), false],
    [rule("rhythm", "isNot", ["x"]), true],
    [rule("rhythm", "empty"), true],
    [rule("tags", "notEmpty"), true],
  ])("%o → %s", (item, expected) => expect(fits(all(item))).toBe(expected));

  test("«todas» y «alguna» se combinan con los grupos", () => {
    const no = rule("visits", "gte", 10);
    const yes = rule("stage", "is", ["vip"]);
    expect(fits(all(yes, no))).toBe(false);
    expect(fits(any(yes, no))).toBe(true);
    expect(fits(all(yes, { match: "any", items: [no, yes] }))).toBe(true);
    expect(fits(any(no, { match: "all", items: [no, yes] }))).toBe(false);
  });

  test("lo que está a medio llenar no filtra; sin nada completo cumplen todos", () => {
    const half = rule("stage", "is", []);
    expect(fits(all(half, rule("visits", "gte", null)))).toBe(true);
    expect(fits(any(half, rule("visits", "gte", 10)))).toBe(false);
    expect(compactConditions(all(half, { match: "any", items: [half] }))).toBeNull();
    expect(matchesConditions(null, () => null)).toBe(true);
    expect(fits(EMPTY_CONDITIONS)).toBe(true);
  });
});

describe("readConditions", () => {
  test("va y vuelve como JSON sin perder nada", () => {
    const group = all(rule("visits", "gte", 5), { match: "any", items: [rule("stage", "is", ["vip"]), rule("name", "empty")] });
    expect(parseConditions(JSON.stringify(group), TYPES)).toEqual(group);
    expect(rulesOf(group)).toHaveLength(3);
  });

  test.each([
    ["un campo que no existe", all(rule("visits", "gte", 5), rule("sueldo", "gte", 5))],
    ["una propiedad heredada", all(rule("toString", "empty"))],
    ["una comparación de otra clase", all(rule("visits", "contains", "5"))],
    ["un valor de otra clase", all(rule("visits", "gte", "cinco"))],
    ["demasiadas condiciones", all(...Array.from({ length: MAX_CONDITIONS + 1 }, () => rule("visits", "gte", 1)))],
    ["nada completo", all()],
  ])("con %s se rechaza entero", (_, group) => expect(readConditions(group, TYPES)).toBeNull());

  test("un texto roto se lee como sin condiciones", () => {
    expect(parseConditions('{"match":"all"', TYPES)).toBeNull();
    expect(parseConditions(null, TYPES)).toBeNull();
    expect(readConditions("hola", TYPES)).toBeNull();
  });

  test("dos filtros iguales lo son aunque sus claves vengan en otro orden", () => {
    const other = { items: [{ value: 5, operator: "gte", field: "visits" }], match: "all" } as ConditionGroup;
    expect(sameConditions(all(rule("visits", "gte", 5)), other)).toBe(true);
    expect(sameConditions(all(rule("visits", "gte", 6)), other)).toBe(false);
    expect(sameConditions(null, undefined)).toBe(true);
  });
});
