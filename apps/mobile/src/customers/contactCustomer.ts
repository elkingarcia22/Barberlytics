import { Linking } from "react-native";

import { toast } from "~/vaho/feedback";

const open = (url: string, failed: string) => Linking.openURL(url).catch(() => toast.error(failed, { description: "Prueba desde otro teléfono." }));

/** «+57 300 123 4567» → «+573001234567»: lo que entienden el marcador y WhatsApp. */
const digitsOf = (phone: string): string => phone.replace(/[^\d+]/g, "");

export const callCustomer = (phone: string): void => void open(`tel:${digitsOf(phone)}`, "Este teléfono no puede llamar");
/** Con `text`, el mensaje llega ya escrito y la persona lo manda. */
export const writeCustomer = (phone: string, text?: string): void => void open(`https://wa.me/${digitsOf(phone).replace("+", "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`, "No se pudo abrir WhatsApp");
/** Un SMS. En la agenda se escribe por SMS, como en la web. */
export const textCustomer = (phone: string): void => void open(`sms:${digitsOf(phone)}`, "Este teléfono no puede enviar mensajes");
