import type { AppMessageKey } from "@/app/i18n/types";
import type { CustomerSource } from "./loyaltyModel";

/** Cómo se escriben los datos de un cliente, sin pintar nada: lo usan la web y la app móvil. */

/**
 * El celular se enseña a medias —prefijo y los cuatro últimos— como en
 * producción: alcanza para reconocer a quién se llama sin dejar el número
 * entero a la vista de quien pase por detrás de la pantalla.
 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return phone;
  const head = phone.trim().split(/\s+/)[0];
  const prefix = head.startsWith("+") && head.length <= 4 ? head : phone.trim().startsWith("+") ? `+${digits.slice(0, 2)}` : digits.slice(0, 3);
  return `${prefix} ••• ••${digits.slice(-4)}`;
}

/** Cómo llegó cada cliente, para el formulario, la ficha y el filtro. */
export const SOURCE_KEYS: Readonly<Record<CustomerSource, AppMessageKey>> = {
  instagram: "customers.origin.instagram",
  google: "customers.origin.google",
  facebook: "customers.origin.facebook",
  tiktok: "customers.origin.tiktok",
  referral: "customers.origin.referral",
  walkin: "customers.origin.walkin",
  other: "customers.origin.other",
};
