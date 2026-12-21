import { describe, expect, test } from "vitest";
import { splitByFindings } from "./markPieces";
import { GRAMMAR, MOMENTS, TRAITS, reviewText, voicePrompt } from "./voiceData";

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
    expect(reviewText("Ingrese su celular")[0]).toMatchObject({ rule: "palabra-vetada", level: "error" });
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
