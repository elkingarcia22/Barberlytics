import { describe, expect, test } from "vitest";
import { checkDraft, draftMessage, draftPromptOf, parseMessageDraftInput } from "./messageDraft";
import { narrate, parseNarrativeInput } from "./narrative";

const body = { kind: "message", locale: "es", reason: "late", sender: "barber" as const, offer: true, hint: "Pasó su ventana y no tiene cita.", example: "Hola {nombre}, soy {barbero}. Tengo libre el {dia}, ¿te lo guardo?" };
const claude = (text: string) => async () => new Response(JSON.stringify({ model: "claude-haiku-5-5", content: [{ type: "text", text }] }), { status: 200 });
const config = { apiKey: "k", model: "m" };

describe("borradores de Seguimiento", () => {
  test("valida la entrada: motivo, quién firma, si hay hueco, la situación y el ejemplo", () => {
    expect(parseMessageDraftInput(body)).toMatchObject({ reason: "late", sender: "barber", offer: true });
    expect(parseMessageDraftInput({ ...body, reason: "otro" })).toBeNull();
    expect(parseMessageDraftInput({ ...body, sender: "nadie" })).toBeNull();
    expect(parseMessageDraftInput({ ...body, offer: "sí" })).toBeNull();
    expect(parseMessageDraftInput({ ...body, kind: "week" })).toBeNull();
  });

  test("acepta un borrador con los marcadores que tocan", () => {
    expect(checkDraft("{nombre}, te extrañamos por aquí. El {dia} tengo un hueco, ¿te sirve? {barbero}", body)).not.toBeNull();
    expect(checkDraft("«Hola {nombre}, el {dia} tengo libre para ti. {barbero}»", body)).toBe("Hola {nombre}, el {dia} tengo libre para ti. {barbero}");
  });

  test("rechaza números, enlaces, marcadores ajenos o que faltan", () => {
    expect(checkDraft("Hola {nombre}, el {dia} te damos 20 % de descuento.", body)).toBeNull();
    expect(checkDraft("Hola {nombre}, reserva el {dia} en www.barberia.co", body)).toBeNull();
    expect(checkDraft("Hola {nombre}, el {dia} te espera {cupon}.", body)).toBeNull();
    expect(checkDraft("Hola, el {dia} tengo libre para ti, ¿te sirve?", body)).toBeNull();
    expect(checkDraft("Hola {nombre}, cuando quieras vuelves por aquí, te esperamos.", body)).toBeNull();
    expect(checkDraft("Hola {Nombre}, el {dia} tengo libre, ¿te sirve?", body)).toBeNull();
    // Si firma la barbería, no hay {barbero}; sin hueco, no hay {dia}.
    expect(checkDraft("Hola {nombre}, soy {barbero}, ¿cuándo vuelves?", { sender: "shop", offer: false })).toBeNull();
    expect(checkDraft("Hola {nombre}, en {barberia} te esperamos cuando quieras.", { sender: "shop", offer: false })).not.toBeNull();
  });

  test("el pedido no lleva datos de ningún cliente: solo la situación y la plantilla", () => {
    const { user } = draftPromptOf(parseMessageDraftInput(body)!);
    expect(user).toContain("{dia}");
    expect(user).toContain("Pasó su ventana");
  });

  test("sin clave responde 501; con un borrador que rompe las reglas, 502", async () => {
    expect((await draftMessage(body, { apiKey: null, model: "m" })).status).toBe(501);
    expect((await draftMessage(body, config, claude("Hola {nombre}, el {dia} a las 3 te espero."))).status).toBe(502);
    const ok = await draftMessage(body, config, claude("Hola {nombre}, el {dia} tengo libre para ti, ¿te lo aparto? {barbero}"));
    expect(await ok.json()).toEqual({ text: "Hola {nombre}, el {dia} tengo libre para ti, ¿te lo aparto? {barbero}", model: "claude-haiku-5-5" });
  });
});

describe("el cliente en tres líneas", () => {
  const facts = { etapa: { label: "Etapa", value: "VIP" }, visitas: { label: "Visitas cobradas", value: "25" }, accion: { label: "Lo que toca", value: "Escribirle: ya le toca volver" } };

  test("es un tipo más de la narración, con las cifras puestas por el servidor", async () => {
    expect(parseNarrativeInput({ kind: "client", locale: "es", facts })).not.toBeNull();
    const ok = await narrate({ kind: "client", locale: "es", facts }, config, claude("Este cliente es {etapa}, con {visitas} visitas. Va bien. Toca {accion}."));
    expect(((await ok.json()) as { text: string }).text).toBe("Este cliente es VIP, con 25 visitas. Va bien. Toca Escribirle: ya le toca volver.");
  });
});
