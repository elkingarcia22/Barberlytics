import type { ChatMessage, Conversation } from "@/lib/chat";

const now = Date.now();
const message = (partial: Partial<ChatMessage> & Pick<ChatMessage, "id" | "role" | "text">): ChatMessage => ({ createdAt: now, status: "done", ...partial });

/** Una conversación ya andada, con todo lo que una respuesta puede traer. */
export const SEED_CONVERSATION: Conversation = {
  id: "seed",
  title: "Clientes nuevos de la semana",
  createdAt: now - 60_000,
  updatedAt: now,
  unread: false,
  messages: [
    message({ id: "u1", role: "user", text: "¿Cuántos clientes nuevos vinieron esta semana y qué hago para que vuelvan?" }),
    message({
      id: "a1",
      role: "agent",
      text: "Esta semana vinieron **38 clientes nuevos** y 9 ya reservaron la segunda visita. ¿Les preparo un mensaje a los otros 29?",
      via: "demo",
      sources: [
        { label: "Clientes nuevos · esta semana", detail: "Clientes › Retención" },
        { label: "Citas reservadas", detail: "Calendario" },
      ],
      card: {
        kind: "bars",
        title: "Clientes nuevos por barbero",
        rows: [
          { label: "Mateo", value: 14 },
          { label: "Daniela", value: 12 },
          { label: "Emilio", value: 8 },
          { label: "Camilo", value: 4 },
        ],
      },
      followups: ["Preparar un mensaje a los 29", "Comparar con la semana pasada", "¿Quiénes son?"],
    }),
  ],
};

export const SEED_HISTORY: readonly Conversation[] = [
  SEED_CONVERSATION,
  { id: "h2", title: "Clientes que no vinieron", createdAt: now - 3 * 3600_000, updatedAt: now - 3 * 3600_000, unread: true, messages: [message({ id: "h2u", role: "user", text: "¿Quiénes no vinieron esta semana?" }), message({ id: "h2a", role: "agent", text: "4 clientes no vinieron; 3 no estaban confirmados." })] },
  { id: "h3", title: "Huecos libres el sábado", createdAt: now - 26 * 3600_000, updatedAt: now - 26 * 3600_000, unread: false, messages: [message({ id: "h3u", role: "user", text: "Huecos libres el sábado" }), message({ id: "h3a", role: "agent", text: "Quedan 5, casi todos en la tarde." })] },
  { id: "h4", title: "Mensaje para los que no vuelven", createdAt: now - 4 * 86_400_000, updatedAt: now - 4 * 86_400_000, unread: false, messages: [message({ id: "h4u", role: "user", text: "Prepárame un mensaje para los que no vuelven" }), message({ id: "h4a", role: "agent", text: "Dejé el borrador para 29 clientes." })] },
];
