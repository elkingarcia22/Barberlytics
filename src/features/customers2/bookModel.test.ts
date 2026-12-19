import { describe, expect, it } from "vitest";
import { NO_FILTERS, countByExperience, countByMoment, experienceOf, bookCsvRows, countByCondition, nextSort, parseSort, sortRows, countByReason, fromGroupFilters, matches, toGroupFilters, paramValue, parseFilters, reasonOf, rhythmLabel, shareOf, tagCountsOf } from "./bookModel";
import type { BookClientState, BookRow } from "./types";

const baseState: BookClientState = {
  stage: "repeat",
  completedVisits: 4,
  cancellations: 0,
  noShows: 0,
  firstVisitAt: "2026-06-01T10:00:00.000Z",
  lastVisitAt: "2026-10-01T10:00:00.000Z",
  rhythmDays: 21,
  condition: { kind: "onRhythm", expectedAt: "2026-10-22T10:00:00.000Z" },
  relationship: { kind: "barber", barberId: "b1", since: "2026-08-01T10:00:00.000Z" },
  wonBackAt: null,
  nextAppointment: null,
};

function row(state: Partial<BookClientState> = {}, extra: Partial<BookRow> = {}): BookRow {
  return { id: "c1", name: "Ana", phone: "3000000000", avatarUrl: null, email: "", branchId: "ma", preferredBarberId: "b1", medicalNotes: 0, tags: [], source: null, ltv: 100, restrictions: [], promo: null, experience: null, moment: null, ...extra, state: { ...baseState, ...state } };
}

describe("experiencia y momentos (lo de Fidelización en la lista)", () => {
  const experience = (overrides: Partial<NonNullable<BookRow["experience"]>> = {}) => ({ weighted: 4.5, trend: "steady" as const, count: 3, unresolved: 0, ...overrides });

  it("pone primero lo que pide actuar: la queja sin resolver, luego que empeora; después buena o regular", () => {
    expect(experienceOf(null)).toBe("unrated");
    expect(experienceOf(experience({ unresolved: 1, trend: "down" }))).toBe("complaint");
    expect(experienceOf(experience({ trend: "down" }))).toBe("worsening");
    expect(experienceOf(experience())).toBe("good");
    expect(experienceOf(experience({ weighted: 3.6 }))).toBe("fair");
  });

  it("filtra por experiencia y por momento abierto desde la URL, y los cuenta", () => {
    const complaint = row({}, { id: "c1", experience: experience({ unresolved: 1 }) });
    const birthday = row({}, { id: "c2", experience: experience(), moment: "birthday" });
    const plain = row({}, { id: "c3" });
    const filters = parseFilters(new URLSearchParams("experiencia=queja"));
    expect(filters.experience).toBe("complaint");
    expect([complaint, birthday, plain].filter((item) => matches(item, filters)).map((item) => item.id)).toEqual(["c1"]);
    const anyMoment = parseFilters(new URLSearchParams("momento=cualquiera"));
    expect([complaint, birthday, plain].filter((item) => matches(item, anyMoment)).map((item) => item.id)).toEqual(["c2"]);
    expect(matches(birthday, { ...NO_FILTERS, moment: "anniversary" })).toBe(false);
    expect(paramValue("experience", "unrated")).toBe("sin-calificar");
    expect(paramValue("moment", "some")).toBe("cualquiera");
    expect(countByExperience([complaint, birthday, plain])).toMatchObject({ complaint: 1, good: 1, unrated: 1 });
    expect(countByMoment([complaint, birthday, plain])).toMatchObject({ some: 1, birthday: 1 });
  });

  it("un grupo guardado conserva la experiencia y el momento", () => {
    const filters = { ...NO_FILTERS, experience: "worsening" as const, moment: "some" as const };
    expect(fromGroupFilters(toGroupFilters(filters))).toMatchObject({ experience: "worsening", moment: "some" });
  });
});

describe("reasonOf", () => {
  it.each([
    ["slipping", 4, "slipping"],
    ["late", 4, "late"],
    ["late", 2, "noSecond"],
    ["lost", 7, "lost"],
    ["onRhythm", 4, null],
    ["due", 4, null],
    ["learning", 1, null],
  ] as const)("%s con %i visitas da %s", (kind, visits, reason) => {
    expect(reasonOf(row({ condition: { kind, expectedAt: "" }, completedVisits: visits }))).toBe(reason);
  });

  it("quien tiene cita por delante no entra en la cola", () => {
    expect(reasonOf(row({ condition: { kind: "late", expectedAt: "" }, nextAppointment: { start: "2026-12-01", barberId: "b1", newToBarber: false } }))).toBeNull();
  });

  it("quien está bloqueado no entra en la cola", () => {
    expect(reasonOf(row({ condition: { kind: "slipping", expectedAt: "" } }, { restrictions: ["blocked"] }))).toBeNull();
  });
});

describe("filtros en la URL", () => {
  it("lee los filtros conocidos e ignora los demás", () => {
    // Arrange
    const params = new URLSearchParams("etapa=vip&condicion=late&relacion=tienda&barbero=b2&motivo=nada&promos=responde");
    // Act / Assert
    expect(parseFilters(params)).toEqual({ stage: "vip", condition: "late", relationship: "shop", barber: "b2", reason: null, tag: null, source: null, wonBack: null, restriction: null, branch: null, promo: "responds", experience: null, moment: null, conditions: null });
  });

  it("filtra por cómo responde a las promociones", () => {
    // Arrange
    const filters = { ...NO_FILTERS, promo: "ignores" as const };
    // Act / Assert
    expect(matches(row({}, { promo: { sent: 3, brought: 0 } }), filters)).toBe(true);
    expect(matches(row({}, { promo: { sent: 3, brought: 1 } }), filters)).toBe(false);
    expect(matches(row({}, { promo: null }), filters)).toBe(false);
    expect(paramValue("promo", "ignores")).toBe("ignora");
  });

  it("escribe la relación en español", () => {
    expect(paramValue("relationship", "barber")).toBe("barbero");
    expect(paramValue("stage", null)).toBeNull();
  });

  it("filtra por etapa, relación y barbero a la vez", () => {
    const vip = row({ stage: "vip" });
    expect(matches(vip, { ...NO_FILTERS, stage: "vip", relationship: "barber", barber: "b1" })).toBe(true);
    expect(matches(vip, { ...NO_FILTERS, relationship: "shop" })).toBe(false);
  });

  it("el barbero de un cliente de la barbería es el que prefiere", () => {
    const shop = row({ relationship: { kind: "shop", barberId: null, since: null } }, { preferredBarberId: "b3" });
    expect(matches(shop, { ...NO_FILTERS, barber: "b3" })).toBe(true);
  });
});

describe("etiquetas, origen y descarga", () => {
  it("filtra por etiqueta y por origen, también por «sin origen»", () => {
    const tagged = row({}, { tags: ["cera mate"], source: "instagram" });
    expect(matches(tagged, { ...NO_FILTERS, tag: "cera mate" })).toBe(true);
    expect(matches(tagged, { ...NO_FILTERS, tag: "barba" })).toBe(false);
    expect(matches(tagged, { ...NO_FILTERS, source: "instagram" })).toBe(true);
    expect(matches(row(), { ...NO_FILTERS, source: "unknown" })).toBe(true);
  });

  it("cuenta las etiquetas de la más usada a la menos", () => {
    expect(tagCountsOf([row({}, { tags: ["b", "a"] }), row({}, { tags: ["a"] })])).toEqual([["a", 2], ["b", 1]]);
  });

  it("la descarga deja fuera el contacto y el dinero si quien mira no los ve", () => {
    const t = (key: string) => key;
    const csv = bookCsvRows(t as never, [row()], () => "Ana Barbera", { showContact: false, showMoney: false });
    expect(csv.header).not.toContain("customers.form.phone");
    expect(csv.header).not.toContain("book.column.ltv");
    expect(csv.rows[0][0]).toBe("Ana");
  });
});

describe("cifras y textos", () => {
  it("cuenta los motivos de hoy", () => {
    const rows = [row({ condition: { kind: "late", expectedAt: "" } }), row({ condition: { kind: "lost", expectedAt: "" } }), row()];
    expect(countByReason(rows)).toEqual({ slipping: 0, late: 1, noSecond: 0, lost: 1, unreliable: 0, birthday: 0, anniversary: 0, visitMilestone: 0, firstThanks: 0, expiring: 0 });
  });

  it("dice el ritmo en semanas desde dos semanas", () => {
    expect(rhythmLabel(21)).toEqual({ key: "book.rhythm.weeks", count: 3 });
    expect(rhythmLabel(10)).toEqual({ key: "book.rhythm.days", count: 10 });
  });

  it("el porcentaje no divide por cero", () => {
    expect(shareOf(1, 0)).toBe(0);
    expect(shareOf(17, 31)).toBe(54.8);
  });
});

describe("fila «Cómo va» y los filtros que faltaban", () => {
  it("cuenta la condición dentro de la etapa elegida", () => {
    // Arrange
    const rows = [row({ stage: "vip", condition: { kind: "late", expectedAt: "" } }), row({ stage: "vip", condition: null }), row({ stage: "new", condition: { kind: "late", expectedAt: "" } })];
    // Act
    const counts = countByCondition(rows.filter((item) => matches(item, { ...NO_FILTERS, stage: "vip" })));
    // Assert
    expect(counts).toEqual({ learning: 0, onRhythm: 0, due: 0, late: 1, slipping: 0, lost: 0 });
  });

  it("filtra a los recuperados", () => {
    const back = row({ wonBackAt: "2026-10-01T10:00:00.000Z" });
    expect(matches(back, { ...NO_FILTERS, wonBack: "yes" })).toBe(true);
    expect(matches(row(), { ...NO_FILTERS, wonBack: "yes" })).toBe(false);
  });

  it("filtra por restricción y por sede", () => {
    const blocked = row({}, { restrictions: ["blocked"], branchId: "ri" });
    expect(matches(blocked, { ...NO_FILTERS, restriction: "blocked" })).toBe(true);
    expect(matches(row(), { ...NO_FILTERS, restriction: "blocked" })).toBe(false);
    expect(matches(blocked, { ...NO_FILTERS, branch: "ri" })).toBe(true);
    expect(matches(blocked, { ...NO_FILTERS, branch: "ma" })).toBe(false);
  });

  it("lee recuperado, restricción y sede de la URL e ignora valores que no existen", () => {
    expect(parseFilters(new URLSearchParams("recuperado=si&restriccion=blocked&sede=ri"))).toMatchObject({ wonBack: "yes", restriction: "blocked", branch: "ri" });
    expect(parseFilters(new URLSearchParams("recuperado=quizas&restriccion=nada"))).toMatchObject({ wonBack: null, restriction: null });
    expect(paramValue("wonBack", "yes")).toBe("si");
  });

  it("un grupo guardado conserva recuperado, restricción y sede", () => {
    const filters = { ...NO_FILTERS, wonBack: "yes", restriction: "smsStop", branch: "ri" } as const;
    expect(fromGroupFilters(toGroupFilters(filters))).toEqual(filters);
  });
});

describe("ordenar la lista", () => {
  const ana = row({ completedVisits: 4, lastVisitAt: "2026-10-01T10:00:00.000Z", stage: "repeat", condition: { kind: "late", expectedAt: "" } }, { id: "a", name: "Ana", ltv: 300 });
  const beto = row({ completedVisits: 9, lastVisitAt: null, stage: "vip", condition: { kind: "lost", expectedAt: "" } }, { id: "b", name: "Beto", ltv: 100 });
  const carla = row({ completedVisits: 1, lastVisitAt: "2026-11-01T10:00:00.000Z", stage: "new", condition: null }, { id: "c", name: "Carla", ltv: 200 });
  const ids = (rows: readonly BookRow[]) => rows.map((item) => item.id);

  it("ordena por número en las dos direcciones", () => {
    expect(ids(sortRows([ana, beto, carla], { key: "visits", dir: "desc" }))).toEqual(["b", "a", "c"]);
    expect(ids(sortRows([ana, beto, carla], { key: "visits", dir: "asc" }))).toEqual(["c", "a", "b"]);
    expect(ids(sortRows([ana, beto, carla], { key: "ltv", dir: "desc" }))).toEqual(["a", "c", "b"]);
  });

  it("quien nunca vino va al final en las dos direcciones", () => {
    expect(ids(sortRows([beto, ana, carla], { key: "lastVisit", dir: "desc" }))).toEqual(["c", "a", "b"]);
    expect(ids(sortRows([beto, ana, carla], { key: "lastVisit", dir: "asc" }))).toEqual(["a", "c", "b"]);
  });

  it("la próxima cita ordena de la más cercana a la más lejana y quien no tiene va al final", () => {
    const soon = row({ nextAppointment: { start: "2026-11-20T10:00:00.000Z", barberId: "b1", newToBarber: false } }, { id: "s", name: "Soon" });
    const later = row({ nextAppointment: { start: "2026-12-01T10:00:00.000Z", barberId: "b1", newToBarber: false } }, { id: "l", name: "Later" });
    expect(ids(sortRows([later, ana, soon], { key: "next", dir: "asc" }))).toEqual(["s", "l", "a"]);
    expect(nextSort(null, "next")).toEqual({ key: "next", dir: "asc" });
  });

  it("la etapa y la condición siguen su orden, no el alfabeto", () => {
    expect(ids(sortRows([ana, beto, carla], { key: "stage", dir: "desc" }))).toEqual(["b", "a", "c"]);
    expect(ids(sortRows([ana, beto, carla], { key: "condition", dir: "desc" }))).toEqual(["b", "a", "c"]);
  });

  it("sin orden deja la lista como viene y no la cambia", () => {
    const rows = [beto, ana];
    expect(sortRows(rows, null)).toBe(rows);
    expect(ids(sortRows(rows, { key: "customer", dir: "asc" }))).toEqual(["a", "b"]);
    expect(ids(rows)).toEqual(["b", "a"]);
  });

  it("lee y escribe el orden en la URL; el segundo clic invierte y otra columna empieza en su dirección", () => {
    expect(parseSort(new URLSearchParams("orden=visits&dir=asc"))).toEqual({ key: "visits", dir: "asc" });
    expect(parseSort(new URLSearchParams("orden=nada"))).toBeNull();
    expect(nextSort(null, "visits")).toEqual({ key: "visits", dir: "desc" });
    expect(nextSort({ key: "visits", dir: "desc" }, "visits")).toEqual({ key: "visits", dir: "asc" });
    expect(nextSort({ key: "visits", dir: "asc" }, "customer")).toEqual({ key: "customer", dir: "asc" });
  });
});
