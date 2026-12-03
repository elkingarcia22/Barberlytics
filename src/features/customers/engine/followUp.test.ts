import { describe, expect, it } from "vitest";
import { DEFAULT_FOLLOW_UP_RULES, DEFAULT_PLAYS, anniversaryOf, expiringOf, offerFor, isFirstThanksDue, visitMilestoneOf, assigneeOf, channelOf, followUpReasonOf, isHeldOut, keepsBooked, leftOutReasonOf, missesIn, otherReasonOf } from "./followUp";
import type { EngineVisit } from "./types";
import type { ClientState } from "./types";

const NOW = new Date("2026-11-17T12:00:00");
const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY).toISOString();

function state(overrides: Partial<ClientState> = {}): ClientState {
  return {
    stage: "repeat",
    completedVisits: 4,
    cancellations: 0,
    noShows: 0,
    firstVisitAt: daysAgo(200),
    lastVisitAt: daysAgo(40),
    rhythmDays: 21,
    condition: { kind: "late", expectedAt: daysAgo(19) },
    relationship: { kind: "barber", barberId: "b1", since: daysAgo(120) },
    wonBackAt: null,
    nextAppointment: null,
    ...overrides,
  };
}

const withKind = (kind: NonNullable<ClientState["condition"]>["kind"], extra: Partial<ClientState> = {}) => state({ condition: { kind, expectedAt: daysAgo(1) }, ...extra });

describe("followUpReasonOf", () => {
  it.each([
    ["late", 4, "late"],
    ["late", 1, "noSecond"],
    ["slipping", 4, "slipping"],
    ["lost", 6, "lost"],
    ["onRhythm", 4, null],
    ["due", 4, null],
    ["learning", 1, null],
  ] as const)("%s con %i visitas es %s", (kind, visits, reason) => {
    expect(followUpReasonOf(withKind(kind, { completedVisits: visits }), DEFAULT_FOLLOW_UP_RULES)).toBe(reason);
  });

  it("sin «se están yendo» en las reglas, esos no entran", () => {
    expect(followUpReasonOf(withKind("slipping"), { ...DEFAULT_FOLLOW_UP_RULES, includeSlipping: false })).toBeNull();
  });

  it("sin «recuperar» en las reglas, los perdidos no entran", () => {
    expect(followUpReasonOf(withKind("lost"), { ...DEFAULT_FOLLOW_UP_RULES, includeLost: false })).toBeNull();
  });
});

describe("leftOutReasonOf", () => {
  const base = { state: state(), blocked: false, pausedUntil: null, lastContactAt: null, now: NOW, waitDays: 30 } as const;

  it("nadie lo deja fuera si no hay motivo", () => {
    expect(leftOutReasonOf(base)).toBeNull();
  });

  it("bloqueado manda sobre lo demás", () => {
    expect(leftOutReasonOf({ ...base, blocked: true, pausedUntil: daysAgo(-5) })).toBe("blocked");
  });

  it("con cita por delante sale de la cola", () => {
    expect(leftOutReasonOf({ ...base, state: state({ nextAppointment: { start: daysAgo(-3), barberId: "b1", newToBarber: false } }) })).toBe("booked");
  });

  it("pausado hasta una fecha que no ha llegado", () => {
    expect(leftOutReasonOf({ ...base, pausedUntil: daysAgo(-5) })).toBe("paused");
    expect(leftOutReasonOf({ ...base, pausedUntil: daysAgo(1) })).toBeNull();
  });

  it("a quien se apartó para medir no se le escribe hasta pasar la espera", () => {
    expect(leftOutReasonOf({ ...base, heldOutAt: daysAgo(3) })).toBe("heldOut");
    expect(leftOutReasonOf({ ...base, heldOutAt: daysAgo(31) })).toBeNull();
  });

  it("se le escribió hace menos de la espera", () => {
    expect(leftOutReasonOf({ ...base, lastContactAt: daysAgo(10) })).toBe("recent");
    expect(leftOutReasonOf({ ...base, lastContactAt: daysAgo(31) })).toBeNull();
  });
});

describe("channelOf", () => {
  it("con permiso y celular se le escribe", () => {
    expect(channelOf({ consent: true, hasPhone: true, attempts: 0, attemptsBeforeCall: 2 })).toBe("message");
  });

  it("sin permiso de promociones se le llama", () => {
    expect(channelOf({ consent: false, hasPhone: true, attempts: 0, attemptsBeforeCall: 2 })).toBe("call");
  });

  it("tras los mensajes sin respuesta que diga la regla, se le llama", () => {
    expect(channelOf({ consent: true, hasPhone: true, attempts: 2, attemptsBeforeCall: 2 })).toBe("call");
  });
});

describe("assigneeOf", () => {
  it("el cliente del barbero lo sigue su barbero", () => {
    expect(assigneeOf(state())).toEqual({ kind: "barber", barberId: "b1" });
  });

  it("el de la barbería lo sigue recepción", () => {
    expect(assigneeOf(state({ relationship: { kind: "shop", barberId: null, since: null } }))).toEqual({ kind: "desk", barberId: null });
  });
});

describe("isHeldOut", () => {
  const ids = Array.from({ length: 200 }, (_, index) => `cli_${index}`);

  it("deja fuera a uno de cada cinco, más o menos", () => {
    const held = ids.filter((id) => isHeldOut({ clientId: id, batchId: "b_1", stage: "repeat", heldOutLastTime: false, enabled: true })).length;
    expect(held).toBeGreaterThan(20);
    expect(held).toBeLessThan(60);
  });

  it("nunca a un VIP, ni dos veces seguidas, ni con la regla apagada", () => {
    for (const id of ids) {
      expect(isHeldOut({ clientId: id, batchId: "b_1", stage: "vip", heldOutLastTime: false, enabled: true })).toBe(false);
      expect(isHeldOut({ clientId: id, batchId: "b_1", stage: "repeat", heldOutLastTime: true, enabled: true })).toBe(false);
      expect(isHeldOut({ clientId: id, batchId: "b_1", stage: "repeat", heldOutLastTime: false, enabled: false })).toBe(false);
    }
  });

  it("es el mismo para el mismo cliente y la misma tanda", () => {
    const first = ids.map((id) => isHeldOut({ clientId: id, batchId: "b_2", stage: "new", heldOutLastTime: false, enabled: true }));
    const again = ids.map((id) => isHeldOut({ clientId: id, batchId: "b_2", stage: "new", heldOutLastTime: false, enabled: true }));
    expect(again).toEqual(first);
  });
});

describe("los motivos que no salen del ritmo", () => {
  const miss = (days: number, status: "noShow" | "cancelled" = "noShow"): EngineVisit => ({ start: daysAgo(days), status, preference: "requested", requestedBarberId: "b1", barberId: "b1", walkIn: false });
  const booked = state({ condition: { kind: "onRhythm", expectedAt: daysAgo(-5) }, nextAppointment: { start: daysAgo(-3), barberId: "b1", newToBarber: false } });
  const base = { birthdayInDays: null, rules: DEFAULT_FOLLOW_UP_RULES, now: NOW };

  it("cuenta las faltas de los últimos 60 días", () => {
    expect(missesIn([miss(10), miss(50, "cancelled"), miss(80)], NOW)).toBe(2);
  });

  it("falla seguido: dos faltas en 60 días y una cita por delante", () => {
    expect(otherReasonOf({ ...base, state: booked, visits: [miss(10), miss(40)] })).toBe("unreliable");
  });

  it("sin cita por delante no es «falla seguido»: no hay nada que confirmar", () => {
    expect(otherReasonOf({ ...base, state: state({ condition: { kind: "onRhythm", expectedAt: daysAgo(-5) } }), visits: [miss(10), miss(40)] })).toBeNull();
  });

  it("cumpleaños: cumple en los próximos 7 días", () => {
    expect(otherReasonOf({ ...base, state: booked, visits: [], birthdayInDays: 0 })).toBe("birthday");
    expect(otherReasonOf({ ...base, state: booked, visits: [], birthdayInDays: 6 })).toBe("birthday");
    expect(otherReasonOf({ ...base, state: booked, visits: [], birthdayInDays: 7 })).toBeNull();
  });

  it("las reglas los pueden apagar", () => {
    const off = { ...DEFAULT_FOLLOW_UP_RULES, includeUnreliable: false, includeBirthday: false };
    expect(otherReasonOf({ ...base, rules: off, state: booked, visits: [miss(10), miss(40)], birthdayInDays: 2 })).toBeNull();
  });

  it("cumpleaños: cada barbería elige cuántos días antes entra", () => {
    const rules = { ...DEFAULT_FOLLOW_UP_RULES, birthday: { ...DEFAULT_FOLLOW_UP_RULES.birthday, daysBefore: 2 } };
    expect(otherReasonOf({ ...base, rules, state: booked, visits: [], birthdayInDays: 2 })).toBe("birthday");
    expect(otherReasonOf({ ...base, rules, state: booked, visits: [], birthdayInDays: 3 })).toBeNull();
  });

  it("falla seguido: las faltas y los días se configuran", () => {
    const strict = { ...DEFAULT_FOLLOW_UP_RULES, unreliable: { misses: 3, days: 60 } };
    expect(otherReasonOf({ ...base, rules: strict, state: booked, visits: [miss(10), miss(40)] })).toBeNull();
    expect(otherReasonOf({ ...base, rules: strict, state: booked, visits: [miss(10), miss(40), miss(50)] })).toBe("unreliable");
  });

  it("aniversario: el hito elegido que cae esta semana, y cada año después del último", () => {
    const rules = { milestones: [6, 12], everyYear: true, play: DEFAULT_FOLLOW_UP_RULES.anniversary.play };
    const monthsAgo = (months: number, plusDays = 0) => {
      const date = new Date(NOW);
      date.setMonth(date.getMonth() - months);
      date.setDate(date.getDate() + plusDays);
      return date.toISOString();
    };
    expect(anniversaryOf(monthsAgo(6), NOW, rules)).toBe(6);
    expect(anniversaryOf(monthsAgo(12, 3), NOW, rules)).toBe(12);
    expect(anniversaryOf(monthsAgo(36), NOW, rules)).toBe(36);
    expect(anniversaryOf(monthsAgo(36), NOW, { ...rules, everyYear: false })).toBeNull();
    expect(anniversaryOf(monthsAgo(9), NOW, rules)).toBeNull();
    expect(anniversaryOf(null, NOW, rules)).toBeNull();
  });

  it("aniversario: entra a la cola con su primera visita cumplida en la fecha del hito", () => {
    const first: EngineVisit = { ...miss(0), status: "completed", start: (() => { const date = new Date(NOW); date.setFullYear(date.getFullYear() - 1); return date.toISOString(); })() };
    const calm = state({ condition: { kind: "onRhythm", expectedAt: daysAgo(-5) } });
    expect(otherReasonOf({ ...base, state: calm, visits: [first] })).toBe("anniversary");
    expect(otherReasonOf({ ...base, rules: { ...DEFAULT_FOLLOW_UP_RULES, includeAnniversary: false }, state: calm, visits: [first] })).toBeNull();
  });

  it("visita número N: la que acaba de cumplir, si es un hito elegido o un múltiplo de 10 después del último", () => {
    const done = (count: number, lastDaysAgo: number): EngineVisit[] => Array.from({ length: count }, (_, index) => ({ ...miss(0), status: "completed" as const, start: daysAgo(lastDaysAgo + (count - 1 - index) * 20) }));
    const rules = { milestones: [10, 25], everyTen: true, play: DEFAULT_FOLLOW_UP_RULES.visitMilestone.play };
    expect(visitMilestoneOf(done(10, 2), NOW, rules)).toBe(10);
    expect(visitMilestoneOf(done(25, 0), NOW, rules)).toBe(25);
    expect(visitMilestoneOf(done(30, 1), NOW, rules)).toBe(30);
    expect(visitMilestoneOf(done(30, 1), NOW, { ...rules, everyTen: false })).toBeNull();
    expect(visitMilestoneOf(done(20, 1), NOW, rules)).toBeNull();
    // Ya pasó la semana después de cumplirla: no entra.
    expect(visitMilestoneOf(done(10, 8), NOW, rules)).toBeNull();
  });

  it("visita número N: entra a la cola y las reglas la pueden apagar", () => {
    const calm = state({ condition: { kind: "onRhythm", expectedAt: daysAgo(-5) } });
    const visits = Array.from({ length: 10 }, (_, index): EngineVisit => ({ ...miss(0), status: "completed", start: daysAgo(1 + index * 400) }));
    expect(otherReasonOf({ ...base, state: calm, visits })).toBe("visitMilestone");
    expect(otherReasonOf({ ...base, rules: { ...DEFAULT_FOLLOW_UP_RULES, includeVisitMilestone: false }, state: calm, visits })).toBeNull();
  });

  it("gracias tras su primera visita: vino una vez, hace entre los días elegidos y una semana más", () => {
    const once = (days: number): EngineVisit[] => [{ ...miss(0), status: "completed", start: daysAgo(days) }];
    const rules = { daysAfter: 3, play: DEFAULT_FOLLOW_UP_RULES.firstThanks.play };
    expect(isFirstThanksDue(once(2), NOW, rules)).toBe(false);
    expect(isFirstThanksDue(once(3), NOW, rules)).toBe(true);
    expect(isFirstThanksDue(once(9), NOW, rules)).toBe(true);
    expect(isFirstThanksDue(once(10), NOW, rules)).toBe(false);
    expect(isFirstThanksDue([...once(5), ...once(40)], NOW, rules)).toBe(false);
    const calm = state({ condition: { kind: "onRhythm", expectedAt: daysAgo(-5) } });
    expect(otherReasonOf({ ...base, state: calm, visits: once(4) })).toBe("firstThanks");
    expect(otherReasonOf({ ...base, rules: { ...DEFAULT_FOLLOW_UP_RULES, includeFirstThanks: false }, state: calm, visits: once(4) })).toBeNull();
    // Si ya agendó la segunda, su cita lo deja fuera.
    expect(keepsBooked("firstThanks")).toBe(false);
  });

  it("algo suyo por vencer: lo primero que vence dentro de los días elegidos, entre lo que se vigila", () => {
    const rules = { daysBefore: 7, kinds: ["package", "coupon"] as ("package" | "coupon")[], play: DEFAULT_FOLLOW_UP_RULES.expiring.play };
    const pack = { kind: "package" as const, name: "Paquete 4 cortes", expiresAt: daysAgo(-5) };
    const coupon = { kind: "coupon" as const, name: "VUELVE1", expiresAt: daysAgo(-3) };
    const far = { kind: "package" as const, name: "Lejano", expiresAt: daysAgo(-20) };
    expect(expiringOf([pack, coupon, far], NOW, rules)).toEqual(coupon);
    expect(expiringOf([pack, coupon], NOW, { ...rules, kinds: ["package"] })).toEqual(pack);
    expect(expiringOf([far], NOW, rules)).toBeNull();
    expect(expiringOf([pack], NOW, { ...rules, daysBefore: 3 })).toBeNull();
    const calm = state({ condition: { kind: "onRhythm", expectedAt: daysAgo(-5) } });
    expect(otherReasonOf({ ...base, state: calm, visits: [], wallet: [pack] })).toBe("expiring");
    expect(otherReasonOf({ ...base, rules: { ...DEFAULT_FOLLOW_UP_RULES, includeExpiring: false }, state: calm, visits: [], wallet: [pack] })).toBeNull();
    expect(keepsBooked("expiring")).toBe(false);
  });

  it("con estos motivos la cita por delante no lo deja fuera", () => {
    expect(keepsBooked("unreliable")).toBe(true);
    expect(keepsBooked("anniversary")).toBe(true);
    expect(keepsBooked("late")).toBe(false);
    expect(leftOutReasonOf({ state: booked, blocked: false, pausedUntil: null, lastContactAt: null, ignoreBooking: true, now: NOW, waitDays: 30 })).toBeNull();
  });
});

describe("si no responde, sube la oferta", () => {
  const play = { ...DEFAULT_PLAYS.late, action: "reminder" as const, nextOffers: [{ action: "discount" as const, discountPct: 15, giftServiceId: null, giftProductId: null, creditAmount: 10 }, { action: "gift" as const, discountPct: 10, giftServiceId: "svc_barba", giftProductId: null, creditAmount: 10 }] };

  it("el primer mensaje lleva la regla del motivo", () => {
    expect(offerFor(play, 0)).toMatchObject({ action: "reminder" });
  });

  it("el 2.º y el 3.º llevan su escalón; después, el último", () => {
    expect(offerFor(play, 1)).toMatchObject({ action: "discount", discountPct: 15 });
    expect(offerFor(play, 2)).toMatchObject({ action: "gift", giftServiceId: "svc_barba" });
    expect(offerFor(play, 5)).toMatchObject({ action: "gift" });
  });

  it("sin escalones, todos llevan lo mismo; y lo demás de la regla no cambia", () => {
    expect(offerFor({ ...play, nextOffers: [] }, 2)).toMatchObject({ action: "reminder" });
    expect(offerFor(play, 1)).toMatchObject({ auto: play.auto, sender: play.sender, askContext: play.askContext });
  });
});
