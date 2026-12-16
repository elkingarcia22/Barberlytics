import { describe, expect, test } from "vitest";
import { DEFAULT_FOLLOW_UP_RULES } from "@/features/customers/engine";
import { followUpRulesSchema } from "./followUpTypes";
import { alignAll, differingCount, setDefault } from "./followUpDefaults";
import { followMessage } from "./followUpModel";

const base = () => {
  const rules = followUpRulesSchema.parse(JSON.parse(JSON.stringify(DEFAULT_FOLLOW_UP_RULES)));
  // Las reglas de fábrica traen «como en general»; aquí cada motivo con la suya, como las deja el modal.
  const own = <T extends { sender: string }>(play: T) => ({ ...play, sender: "barber" as const });
  return { ...rules, plays: { late: own(rules.plays.late), noSecond: own(rules.plays.noSecond), slipping: own(rules.plays.slipping), lost: own(rules.plays.lost) }, birthday: { ...rules.birthday, play: own(rules.birthday.play) } };
};

describe("ajustes por defecto de las reglas", () => {
  test("cambiar uno cambia los motivos que tenían el de antes y respeta los que tienen el suyo", () => {
    // Arrange: «Para recuperar» sale solo por su cuenta
    const rules = { ...base(), plays: { ...base().plays, lost: { ...base().plays.lost, auto: true } } };
    expect(differingCount(rules, "auto")).toBe(1);
    // Act
    const next = setDefault(rules, "auto", true);
    // Assert: ahora todos los de ritmo salen solos y ninguno difiere; los momentos son de Fidelización y no se tocan
    expect(next.defaults.auto).toBe(true);
    expect(next.plays.late.auto).toBe(true);
    expect(next.birthday.play.auto).toBe(false);
    expect(differingCount(next, "auto")).toBe(0);
  });

  test("los días y «aún no» solo tocan los motivos de ritmo", () => {
    const next = setDefault(base(), "afterDays", 5);
    expect(next.plays.slipping.afterDays).toBe(5);
    expect(next.birthday.play.afterDays).toBe(0);
  });

  test("«Igualar todos» deja a cada motivo con el valor por defecto", () => {
    const rules = { ...base(), plays: { ...base().plays, late: { ...base().plays.late, askContext: false } } };
    expect(differingCount(rules, "askContext")).toBeGreaterThan(0);
    expect(differingCount(alignAll(rules, "askContext"), "askContext")).toBe(0);
  });
});

describe("el texto propio sigue a la regla", () => {
  const t = ((key: string) => key) as unknown as Parameters<typeof followMessage>[0];
  const play = { action: "reminder" as const, askContext: false, message: "Qué más, {nombre}." };

  test("si pasa a llevar algo, suma {oferta}; si deja de llevarlo, lo quita", () => {
    expect(followMessage(t, "barber", play, { action: "discount" }).message).toBe("Qué más, {nombre}. {oferta}");
    expect(followMessage(t, "barber", { ...play, action: "discount", message: "Hola. {oferta}" }, { action: "reminder" }).message).toBe("Hola.");
  });

  test("pasar a «Preguntar qué pasó» o salir de ella vuelve al texto de siempre", () => {
    expect(followMessage(t, "barber", play, { action: "askWhy" }).message).toBeNull();
    expect(followMessage(t, "barber", { ...play, action: "askWhy" }, { action: "reminder" }).message).toBeNull();
  });
});
