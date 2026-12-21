import { describe, expect, test, vi } from "vitest";
import { reviewText } from "../../../scripts/lib/voice.mjs";
import { createDemoBackend } from "./demoBackend";
import type { ChatMessage, ChatReply } from "./types";

async function ask(question: string, history: readonly ChatMessage[] = []): Promise<ChatReply> {
  vi.useFakeTimers();
  const promise = createDemoBackend({ delay: 0 }).reply(question, history, new AbortController().signal);
  await vi.runAllTimersAsync();
  return promise;
}

/** Lo que lee la persona en una respuesta: el texto, las sugerencias y las opciones. */
const readable = (reply: ChatReply) => [reply.text, ...(reply.followups ?? []), ...(reply.question?.options ?? [])];

describe("createDemoBackend", () => {
  test("un pedido abierto contesta con una pregunta con opciones para acotarlo", async () => {
    const reply = await ask("Prepárame un mensaje para los clientes que no vuelven.");

    expect(reply.question?.options.length).toBeGreaterThanOrEqual(3);
    expect(reply.question?.otherPlaceholder).toBeTruthy();
  });

  test("con la opción ya elegida en el historial deja el mensaje en borrador, con a quiénes y cuántos", async () => {
    const history: ChatMessage[] = [
      { id: "1", role: "user", text: "Prepárame un mensaje para los que no vuelven", createdAt: 1, status: "done" },
      { id: "2", role: "agent", text: "¿A quiénes?", createdAt: 2, status: "done", question: { options: ["Los que no vuelven hace 45 días"], answer: "Los que no vuelven hace 45 días" } },
      { id: "3", role: "user", text: "Los que no vuelven hace 45 días", createdAt: 3, status: "done" },
    ];

    const reply = await ask("Los que no vuelven hace 45 días", history);

    expect(reply.question).toBeUndefined();
    expect(reply.text).toContain("29 clientes");
    expect(reply.text).toContain("No se envía hasta que lo apruebes");
    expect(reply.followups?.length).toBeGreaterThan(0);
  });

  test("los clientes nuevos traen una tarjeta de barras por barbero", async () => {
    const reply = await ask("¿Cuántos clientes nuevos vinieron esta semana?");

    expect(reply.card?.kind).toBe("bars");
    expect(reply.sources?.length).toBeGreaterThan(0);
  });

  test("los que no vinieron traen cifras y el dinero con formato", async () => {
    const reply = await ask("¿Quiénes no vinieron esta semana?");

    expect(reply.card?.kind).toBe("metrics");
    expect(reply.text).toMatch(/\$\s140\.000/);
  });

  test("todas las respuestas pasan la revisión de la voz", async () => {
    for (const question of ["clientes nuevos", "no vinieron", "huecos el sábado", "prepárame un mensaje", "algo que no entiende"]) {
      const reply = await ask(question);
      for (const text of readable(reply)) expect({ question, text, findings: reviewText(text, { moment: "ia" }) }).toMatchObject({ findings: [] });
    }
  });

  test("respeta la cancelación", async () => {
    vi.useFakeTimers();
    const backend = createDemoBackend({ delay: 1000 });
    const controller = new AbortController();

    const promise = backend.reply("hola", [], controller.signal);
    controller.abort();

    await expect(promise).rejects.toThrow();
  });
});
