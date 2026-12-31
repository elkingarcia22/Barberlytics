import { PHONE_COUNTRIES, parseE164 } from "@/components/forms/phoneCountries";

/** Los países que exigen el largo exacto del número: Colombia, Estados Unidos y Venezuela. */
const EXACT_DIAL_CODES: ReadonlySet<string> = new Set(["+57", "+1", "+58"]);
const EXACT_LENGTH = 10;
const MIN_DIGITS = 8;

/** Un celular que se puede guardar: 10 dígitos justos en esos tres países; en los demás, 8 o más. */
export function isValidCustomerPhone(phone: string): boolean {
  const { country, national } = parseE164(phone, PHONE_COUNTRIES);
  if (country && EXACT_DIAL_CODES.has(country.dialCode)) return national.length === EXACT_LENGTH;
  return phone.replace(/\D/g, "").length >= MIN_DIGITS;
}
