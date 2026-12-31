import type { MockOutboxMessage } from "../booking/state";
import type { MockClient } from "../calendar/seed";

/**
 * Los avisos de demostración de Alejandro García (`cli_029`): uno por cada canal y cada final posible (entregado, no
 * entregado, no salió y sin confirmar). Solo se usan si él no tiene avisos propios.
 */
export const DEMO_CLIENT = "cli_029";
const DAY_MS = 86_400_000;
const DEMO_EMAIL = "alejandro.garcia@correo.com";

type DemoMessage = Pick<MockOutboxMessage, "kind" | "channel" | "status"> & Partial<Pick<MockOutboxMessage, "delivery" | "error" | "by">> & { days: number };

const DEMO: readonly DemoMessage[] = [
  { kind: "thanks", channel: "whatsapp", status: "sent", delivery: "delivered", days: 24 },
  { kind: "reviewRequest", channel: "sms", status: "sent", days: 24 },
  { kind: "receipt", channel: "email", status: "sent", delivery: "delivered", days: 24 },
  { kind: "reminder24h", channel: "whatsapp", status: "sent", delivery: "delivered", days: 25 },
  { kind: "confirmation", channel: "sms", status: "sent", delivery: "delivered", days: 27 },
  { kind: "reminder24h", channel: "whatsapp", status: "failed", error: "El número no tiene WhatsApp.", days: 49 },
  { kind: "receipt", channel: "email", status: "failed", delivery: "undelivered", error: "El buzón está lleno.", days: 52 },
  { kind: "manual", channel: "whatsapp", status: "sent", by: "Carolina Vargas", days: 70 },
  { kind: "birthday", channel: "whatsapp", status: "sent", delivery: "delivered", days: 120 },
];

export function demoOutboxOf(client: MockClient, now: Date): MockOutboxMessage[] {
  return DEMO.map(({ days, ...message }, index) => {
    const at = `${new Date(now.getTime() - days * DAY_MS).toISOString().slice(0, 11)}${14 + (index % 6)}:00:00.000Z`;
    return { ...message, id: `demo_msg_${index + 1}`, appointmentId: "", clientId: client.id, to: message.channel === "email" ? DEMO_EMAIL : client.phone, sendAt: at, sentAt: at };
  });
}
