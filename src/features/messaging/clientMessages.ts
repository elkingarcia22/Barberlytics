/**
 * Lo que lee el cliente en cada aviso, en los dos idiomas que manda la plataforma. No sale del diccionario de la app:
 * el idioma es el de la sucursal, no el de quien mira la vista previa.
 */

export type MessageLanguage = "es" | "en";

export interface ClientMessageText {
  subject: string;
  body: string;
}

export interface MessageSample {
  client: string;
  service: string;
  barber: string;
  when: string;
  branch: string;
}

type Template = (sample: MessageSample) => ClientMessageText;

const TEMPLATES: Readonly<Record<string, Readonly<Record<MessageLanguage, Template>>>> = {
  bookingConfirmed: {
    es: ({ client, service, barber, when, branch }) => ({ subject: `Tu cita en ${branch}`, body: `Hola, ${client}. Tu cita quedó lista: ${service} con ${barber}, ${when}, en ${branch}.` }),
    en: ({ client, service, barber, when, branch }) => ({ subject: `Your appointment at ${branch}`, body: `Hi ${client}. You're booked: ${service} with ${barber}, ${when}, at ${branch}.` }),
  },
  bookingRescheduled: {
    es: ({ client, service, barber, when }) => ({ subject: "Tu cita cambió de hora", body: `Hola, ${client}. Movimos tu cita: ${service} con ${barber}, ahora ${when}.` }),
    en: ({ client, service, barber, when }) => ({ subject: "Your appointment has a new time", body: `Hi ${client}. We moved your appointment: ${service} with ${barber}, now ${when}.` }),
  },
  bookingCancelled: {
    es: ({ client, service, when }) => ({ subject: "Tu cita se canceló", body: `Hola, ${client}. Se canceló tu cita de ${service}, ${when}. Reserva otra cuando quieras.` }),
    en: ({ client, service, when }) => ({ subject: "Your appointment was cancelled", body: `Hi ${client}. Your ${service} appointment, ${when}, was cancelled. Book another one whenever you like.` }),
  },
  bookingReminder: {
    es: ({ client, barber, when, branch }) => ({ subject: "Recuerda tu cita", body: `Hola, ${client}. Te esperamos ${when} con ${barber}, en ${branch}.` }),
    en: ({ client, barber, when, branch }) => ({ subject: "Your appointment is coming up", body: `Hi ${client}. See you ${when} with ${barber}, at ${branch}.` }),
  },
  bookingMissed: {
    es: ({ client, service }) => ({ subject: "No alcanzaste a llegar", body: `Hola, ${client}. Hoy no pudiste venir a tu ${service}. Reserva otra hora cuando quieras.` }),
    en: ({ client, service }) => ({ subject: "We missed you", body: `Hi ${client}. You couldn't make it to your ${service} today. Book another time whenever you like.` }),
  },
  giftcardReceived: {
    es: ({ client, branch }) => ({ subject: "Te regalaron una tarjeta", body: `Hola, ${client}. Tienes una tarjeta de regalo para usar en ${branch}. Muestra tu código al pagar.` }),
    en: ({ client, branch }) => ({ subject: "You got a gift card", body: `Hi ${client}. You have a gift card to use at ${branch}. Show your code when you pay.` }),
  },
  proactiveBooking: {
    es: ({ client, barber, when }) => ({ subject: "Ya casi te toca", body: `Hola, ${client}. ${barber} tiene libre ${when}. ¿Te la apartamos?` }),
    en: ({ client, barber, when }) => ({ subject: "It's almost time for a cut", body: `Hi ${client}. ${barber} is free ${when}. Shall we save it for you?` }),
  },
};

const SMS_FOOTER: Readonly<Record<MessageLanguage, string>> = { es: "Responde STOP o BAJA para no recibir más SMS.", en: "Reply STOP to stop receiving texts." };

export const hasPreview = (event: string): boolean => event in TEMPLATES;

/** El aviso con datos de ejemplo. Un SMS cierra siempre con cómo dejar de recibirlos. */
export function clientMessage(event: string, channel: string, language: MessageLanguage, sample: MessageSample): ClientMessageText | null {
  const text = TEMPLATES[event]?.[language](sample);
  if (!text) return null;
  return channel === "sms" ? { ...text, body: `${text.body}\n\n${SMS_FOOTER[language]}` } : text;
}
