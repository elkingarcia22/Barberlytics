import { PHONE_COUNTRIES, type CountryCode } from "@/components/forms/phoneCountries";
import { splitName, type CustomerInput } from "./types";

/** Desde cuántas cifras lo buscado se toma por un celular (la misma regla de la app actual). */
const MIN_PHONE_DIGITS = 7;
const DEFAULT_COUNTRY: CountryCode = "US";

/** El país de una sucursal (como lo guarda su ficha: código o nombre) en la lista del campo de celular. */
export function phoneCountryOf(country: string | null | undefined): CountryCode {
  return PHONE_COUNTRIES.find((item) => item.code === country || item.name === country)?.code ?? DEFAULT_COUNTRY;
}

/** Lo que se buscó y no apareció, ya puesto en el campo que le toca: el celular, el correo o el nombre. */
export function prefillFromSearch(query: string, country: CountryCode): Partial<CustomerInput> {
  const text = query.trim();
  if (!text) return {};
  if (text.includes("@")) return { email: text };
  if (/^[\d\s()+.-]+$/.test(text)) {
    const digits = text.replace(/\D/g, "");
    if (digits.length < MIN_PHONE_DIGITS) return {};
    if (text.startsWith("+")) return { phone: `+${digits}` };
    const { dialCode, length } = PHONE_COUNTRIES.find((item) => item.code === country) ?? PHONE_COUNTRIES[0];
    const prefix = dialCode.slice(1);
    const hasPrefix = digits.length === prefix.length + length && digits.startsWith(prefix);
    return { phone: hasPrefix ? `+${digits}` : `${dialCode}${digits.slice(0, length)}` };
  }
  return /\d/.test(text) ? {} : splitName(text);
}
