import type { AppMessageKey } from "@/app/i18n/types";
import { defaultWeekHours, parseWeekHours } from "@/features/branches/branchHours";
import type { FieldErrors } from "../SettingsFormParts";
import type { BranchInput, Gateway, TaxGroup } from "../settingsTypes";
import { COUNTRY_PACKS, GATEWAY_COUNTRY_OK, branchDefaultsFor, findUsualTaxGroup, isValidTaxId, packOf, type PackCountry, type TaxIdKind } from "../countryPack";

export const EMPTY_BRANCH: BranchInput = { name: "", legalName: "", taxId: "", country: "", state: "", city: "", address: "", zipcode: "", phone: "", currency: "USD", language: "es", timezone: "America/New_York", taxGroupId: null, gatewayId: null, description: "", googleMaps: "", photos: [], hours: defaultWeekHours() };
export const COUNTRY_KEYS: Readonly<Record<PackCountry, AppMessageKey>> = { CO: "cfg.country.CO", MX: "cfg.country.MX", US: "cfg.country.US" };
export const TAX_ID_KEYS: Readonly<Record<TaxIdKind, { label: AppMessageKey; error: AppMessageKey }>> = {
  nit: { label: "cfg.taxId.nit", error: "cfg.taxId.nitError" },
  rfc: { label: "cfg.taxId.rfc", error: "cfg.taxId.rfcError" },
  ein: { label: "cfg.taxId.ein", error: "cfg.taxId.einError" },
};

/**
 * Elegir el país pone lo suyo: moneda, zona (si la que había no es de allí) e idioma; el impuesto habitual si
 * ya existe con ese nombre, y quita la pasarela si no opera allí.
 */
export function applyCountry(draft: BranchInput, country: PackCountry, taxGroups: readonly TaxGroup[], gateways: readonly Gateway[]): BranchInput {
  const pack = COUNTRY_PACKS[country];
  const defaults = branchDefaultsFor(country, draft);
  const usualTax = findUsualTaxGroup(country, taxGroups);
  const gateway = gateways.find((item) => item.id === draft.gatewayId);
  return {
    ...draft,
    country,
    ...defaults,
    taxGroupId: usualTax?.id ?? (pack.taxGroup ? draft.taxGroupId : null),
    gatewayId: gateway && GATEWAY_COUNTRY_OK(gateway.provider, country) ? draft.gatewayId : null,
  };
}

const REQUIRED = ["country", "state", "city"] as const;

const MIN_PHONE_DIGITS = 8;
const URL_LIKE = /^https?:\/\/\S+\.\S+/;

/** Lo que falta o está mal en la ficha de una sucursal, campo por campo. */
export function validateBranch(draft: BranchInput, t: (key: AppMessageKey) => string): FieldErrors {
  const errors: FieldErrors = {};
  if (draft.name.trim().length < 2) errors.name = t("cfg.branches.error.name");
  for (const key of REQUIRED) if (!draft[key].trim()) errors[key] = t("cfg.required");
  if (draft.phone.replace(/\D/g, "").length < MIN_PHONE_DIGITS) errors.phone = t("cfg.branches.error.phone");
  const pack = packOf(draft.country);
  if (pack && !isValidTaxId(pack.country, draft.taxId)) errors.taxId = t(TAX_ID_KEYS[pack.taxIdKind].error);
  if (draft.googleMaps.trim() && !URL_LIKE.test(draft.googleMaps.trim())) errors.googleMaps = t("cfg.business.error.url");
  if (!parseWeekHours(draft.hours)) errors.hours = t("cfg.branches.hoursError");
  return errors;
}
