import { describe, expect, test } from "vitest";
import { appEs } from "@/app/i18n";
import { appEn } from "@/app/i18n/en";
import { en as systemEn, es as systemEs } from "@/i18n";
import { splitByFindings } from "./markPieces";
import { BLOCKING_RULES, GRAMMAR, MOMENTS, RULE_GUIDE, TRAITS, VOICES, VOICE_EXCEPTIONS, momentForKey, reviewEntry, reviewText, voicePrompt } from "./voiceData";

const rules = (text: string, moment?: string) => reviewText(text, { moment }).map((finding) => finding.rule);

describe("reviewText", () => {
  test("el «después» de cada momento pasa sin hallazgos", () => {
    for (const moment of MOMENTS) expect({ moment: moment.id, found: rules(moment.after, moment.id) }).toEqual({ moment: moment.id, found: [] });
  });

  test("el ejemplo bueno de cada rasgo y de cada regla pasa la revisión", () => {
    for (const trait of TRAITS) expect({ trait: trait.id, found: rules(trait.example.after) }).toEqual({ trait: trait.id, found: [] });
    for (const rule of GRAMMAR) expect({ rule: rule.id, found: rules(rule.good, rule.id === "botones" ? "boton" : undefined) }).toEqual({ rule: rule.id, found: [] });
  });

  test("cada hallazgo dice dónde está y cuánto ocupa, para subrayarlo", () => {
    const text = "Eliminar el link";
    const pieces = splitByFindings(text, reviewText(text));
    expect(pieces.map((piece) => [piece.text, piece.finding !== undefined])).toEqual([["Eliminar", true], [" el ", false], ["link", true]]);
  });

  test("el vocabulario propone la palabra que va", () => {
    const [finding] = reviewText("Eliminar la sede");
    expect(finding.message).toContain("«Borrar»");
    expect(rules("Eliminar la sede")).toEqual(["vocabulario", "vocabulario"]);
  });

  test("el usted es un error, no un aviso", () => {
    expect(reviewText("Ingrese su celular")[0]).toMatchObject({ rule: "usted", level: "error" });
  });

  test("«por favor» solo se admite con el cliente que reserva", () => {
    expect(rules("Por favor, espera un momento")).toEqual(["palabra-vetada"]);
    expect(rules("Por favor, llega 5 minutos antes", "reserva")).toEqual([]);
  });

  test("la exclamación depende del momento", () => {
    expect(rules("¡Cita agendada!", "exito")).toEqual(["exclamacion"]);
    expect(rules("¡Meta cumplida! 120 servicios este mes.", "logro")).toEqual([]);
  });

  test("un botón: largo, genérico o sin verbo", () => {
    expect(rules("Enviar recordatorio por SMS al cliente", "boton")).toContain("boton-largo");
    expect(rules("Aceptar", "boton")).toEqual(["boton-generico"]);
    expect(rules("Nueva cita", "boton")).toEqual(["boton-verbo"]);
  });

  test("el género de un tercero se nombra", () => {
    expect(rules("No contesta. Llámalo.")).toEqual(["genero"]);
  });
});

test("el prompt lleva las instrucciones y un ejemplo por momento", () => {
  const prompt = voicePrompt();
  expect(prompt).toContain("<instructions>");
  expect(prompt.match(/<example /g)).toHaveLength(MOMENTS.length);
});

describe("reviewEntry: un texto de catálogo, revisado como lo que es", () => {
  test("el momento sale de la clave", () => {
    expect(momentForKey("calendar.action.book")).toBe("boton");
    expect(momentForKey("calendar.action.bookTitle")).toBeUndefined();
    expect(momentForKey("customers.action.bookBlocked")).toBeUndefined();
    expect(momentForKey("calendar.notes.saveError")).toBe("error");
    expect(momentForKey("customers.list.emptyHint")).toBe("vacio");
    expect(momentForKey("calendar.notes.deleteTitle")).toBe("borrar");
    expect(momentForKey("calendar.notes.saved")).toBe("exito");
    expect(momentForKey("clipper.greeting")).toBe("ia");
    expect(momentForKey("booking.step.title", "src/app/i18n/booking/es.ts")).toBe("reserva");
    expect(momentForKey("customers.title")).toBeUndefined();
  });

  test("un botón de catálogo se revisa como botón y bloquea lo que no tiene discusión", () => {
    const [finding] = reviewEntry("calendar.action.ok", "Aceptar");
    expect(finding).toMatchObject({ rule: "boton-generico", level: "error", moment: "boton" });
    expect(reviewEntry("calendar.notes.saved", "Nota guardada.").map((item) => item.level)).not.toContain("error");
  });

  test("una excepción con nombre admite su palabra solo en sus claves", () => {
    expect(VOICE_EXCEPTIONS.every((exception) => exception.reason.length > 20)).toBe(true);
    expect(reviewEntry("customers.privacy.logged", "Solicitud anotada")).toEqual([]);
    expect(reviewEntry("calendar.notes.logged", "Solicitud anotada").map((item) => item.rule)).toEqual(["palabra-vetada"]);
  });

  test("el plural va en `_plural`, no entre paréntesis", () => {
    expect(rules("{count} cita(s) sin cobrar")).toEqual(["plural-a-mano"]);
    expect(rules("{count} citas sin cobrar")).toEqual([]);
  });

  test("cada regla que bloquea o avisa dice dónde la explica la doc", () => {
    const seen = ["vocabulario", "palabra-vetada", "usted", "genero", "emoji", "exclamacion", "frase-larga", "plural-a-mano", "boton-largo", "boton-generico", "boton-verbo", "puntuacion", "borrar"];
    for (const rule of [...seen, ...BLOCKING_RULES]) expect({ rule, guide: RULE_GUIDE[rule]?.section }).toEqual({ rule, guide: expect.any(String) });
  });
});

describe("la voz en inglés: la misma personalidad, sus propias palabras", () => {
  const en = VOICES.en;
  const enRules = (text: string, moment?: string) => reviewText(text, { moment, locale: "en" }).map((finding) => finding.rule);

  test("tiene los mismos rasgos, momentos y reglas que el español", () => {
    expect(en.traits.map((item) => item.id)).toEqual(TRAITS.map((item) => item.id));
    expect(en.moments.map((item) => item.id)).toEqual(MOMENTS.map((item) => item.id));
    expect(en.grammar.map((item) => item.id)).toEqual(GRAMMAR.map((item) => item.id));
    expect(en.moments.map((item) => item.exclaim)).toEqual(MOMENTS.map((item) => item.exclaim));
  });

  test("sus ejemplos buenos pasan su propia revisión", () => {
    for (const moment of en.moments) expect({ moment: moment.id, found: enRules(moment.after, moment.id) }).toEqual({ moment: moment.id, found: [] });
    for (const trait of en.traits) expect({ trait: trait.id, found: enRules(trait.example.after) }).toEqual({ trait: trait.id, found: [] });
    for (const rule of en.grammar) expect({ rule: rule.id, found: enRules(rule.good, rule.id === "botones" ? "boton" : undefined) }).toEqual({ rule: rule.id, found: [] });
  });

  test("revisa con las palabras del inglés, no con las del español", () => {
    expect(enRules("Kindly ask the user")).toEqual(["usted", "usted", "vocabulario"]);
    expect(enRules("Eliminar el link")).toEqual([]);
    expect(enRules("Call him/her")).toEqual(["genero"]);
    expect(enRules("Please try again")).toEqual(["palabra-vetada"]);
    expect(enRules("Please choose a time", "reserva")).toEqual([]);
    expect(enRules("OK", "boton")).toEqual(["boton-generico"]);
    expect(enRules("Appointment booked!!")).toEqual(["exclamacion"]);
  });

  test("el idioma sale del archivo y las excepciones son del suyo", () => {
    expect(reviewEntry("booking.branch.title", "Which location?", { file: "src/app/i18n/booking/en.ts" })).toEqual([]);
    expect(reviewEntry("metrics.thisBranch", "This location", { file: "src/app/i18n/en.ts" }).map((item) => item.rule)).toEqual(["vocabulario"]);
    expect(reviewEntry("legal.dpa.title", "Data processing agreement", { file: "src/app/i18n/legal/legal.en.ts" })).toEqual([]);
  });

  test("el prompt en inglés habla en inglés y lleva sus ejemplos", () => {
    const prompt = voicePrompt("en");
    expect(prompt).toContain("You write the copy for Barberlytics");
    expect(prompt).toContain(en.moments[0].after);
    expect(voicePrompt()).toContain("«solicitud»");
  });
});


describe("el glosario, los verbos y las referencias: lo que la voz sí dice", () => {
  const ids = (list: readonly { id: string }[]) => list.map((item) => item.id);
  const catalogs = { es: { ...systemEs, ...appEs }, en: { ...systemEn, ...appEn } } as Record<"es" | "en", Record<string, string>>;

  test("los dos idiomas tienen los mismos términos, verbos y referencias", () => {
    expect(ids(VOICES.en.glossaryGroups)).toEqual(ids(VOICES.es.glossaryGroups));
    expect(ids(VOICES.en.glossary)).toEqual(ids(VOICES.es.glossary));
    expect(ids(VOICES.en.verbs)).toEqual(ids(VOICES.es.verbs));
    expect(VOICES.en.references.map((r) => [r.moment, r.key])).toEqual(VOICES.es.references.map((r) => [r.moment, r.key]));
  });

  test("cada término cae en un grupo y cada referencia en un momento", () => {
    for (const voice of Object.values(VOICES)) {
      const groups = new Set(ids(voice.glossaryGroups));
      for (const term of voice.glossary) expect({ term: term.id, group: groups.has(term.group) }).toEqual({ term: term.id, group: true });
      for (const moment of voice.moments) expect({ moment: moment.id, refs: voice.references.some((r) => r.moment === moment.id) }).toEqual({ moment: moment.id, refs: true });
    }
  });

  test("cada referencia es el texto de hoy del catálogo y pasa la revisión", () => {
    for (const voice of Object.values(VOICES))
      for (const ref of voice.references) {
        expect({ key: ref.key, text: catalogs[voice.locale][ref.key] }).toEqual({ key: ref.key, text: ref.text });
        expect({ key: ref.key, found: reviewText(ref.text, { moment: ref.moment, locale: voice.locale }).map((f) => f.rule) }).toEqual({ key: ref.key, found: [] });
      }
  });

  test("lo que un término evita lo encuentra su expresión, y lo que dice que va pasa", () => {
    for (const voice of Object.values(VOICES))
      for (const term of voice.glossary.filter((item) => item.avoid)) {
        for (const word of term.avoid ?? []) expect({ word, rules: reviewText(word, { locale: voice.locale }).map((f) => f.rule) }).toEqual({ word, rules: ["glosario"] });
        expect({ term: term.term, found: reviewText(term.term, { locale: voice.locale }).filter((f) => f.rule === "glosario") }).toEqual({ term: term.term, found: [] });
      }
  });

  test("el glosario no repite lo que ya cubre el vocabulario", () => {
    for (const voice of Object.values(VOICES)) {
      const vocabulary = voice.vocabulary.flatMap((v) => v.instead.map((word) => word.toLowerCase()));
      for (const term of voice.glossary) for (const word of term.avoid ?? []) expect({ word, repeated: vocabulary.includes(word.toLowerCase()) }).toEqual({ word, repeated: false });
    }
  });

  test("un botón con un verbo que no va propone el del banco; en la reserva, «Pagar» vale", () => {
    expect(reviewText("Inactivar", { moment: "boton" }).map((f) => f.message)).toEqual([expect.stringContaining("«Desactivar»")]);
    expect(reviewText("Pagar cita", { moment: "boton" }).map((f) => f.rule)).toEqual(["glosario"]);
    expect(reviewText("Pagar cita", { moment: "reserva" })).toEqual([]);
    expect(reviewText("Submit", { moment: "boton", locale: "en" }).map((f) => f.rule)).toEqual(["verbo"]);
    for (const voice of Object.values(VOICES)) for (const verb of voice.verbs) expect({ verb: verb.use, found: reviewText(verb.use, { moment: "boton", locale: voice.locale }).filter((f) => f.rule === "verbo") }).toEqual({ verb: verb.use, found: [] });
  });

  test("en una lista cada punto es su propia frase, y un nombre del código no es vocabulario", () => {
    const item = "• Una lista de registros con buscador y filtros va en su bloque";
    const rules = (text: string) => reviewText(text).map((finding) => finding.rule);
    expect(rules([item, item, item].join("\n"))).toEqual([]);
    expect(rules(`• ${"palabra ".repeat(30).trim()}`)).toContain("frase-larga");
    expect(rules("`links` trae los atajos")).toEqual([]);
    expect(rules("Los links traen los atajos")).toContain("vocabulario");
  });

  test("el prompt lleva el glosario, los verbos y las referencias", () => {
    const prompt = voicePrompt("es");
    expect(prompt).toContain("Glosario del oficio");
    expect(prompt).toContain("- Cita:");
    expect(prompt).toContain("Inactivar (→ Desactivar)");
    expect(prompt).toContain("<references>");
    expect(voicePrompt("en")).toContain("- Appointment:");
  });
});
