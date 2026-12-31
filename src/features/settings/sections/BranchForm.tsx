import { useAppT } from "@/app/i18n";
import { Field, PhoneInput } from "@/components/forms";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Text } from "@/components/typography";
import { CatalogGalleryField } from "@/features/catalog/CatalogGalleryField";
import { BranchHoursField } from "./BranchHoursField";
import { applyCountry, COUNTRY_KEYS, TAX_ID_KEYS } from "./branchDraft";
import type { ListFormContext } from "../SettingsListParts";
import { useSettingsList } from "../settingsQueries";
import { CURRENCIES, gatewaySchema, taxGroupSchema, type BranchInput } from "../settingsTypes";
import { GATEWAY_COUNTRY_OK, PACK_COUNTRIES, packCountryOf, packOf, timezonesFor, type PackCountry } from "../countryPack";

const LANGUAGES: readonly { id: string; name: string }[] = [
  { id: "es", name: "Español" },
  { id: "en", name: "English" },
];
/** El valor de un select que no elige nada (Radix no admite la cadena vacía). */
const NONE = "none";

export interface BranchFormProps extends Pick<ListFormContext<BranchInput>, "draft" | "set" | "replace" | "errors"> {
  /** El alta rápida desde la cabecera: sin fotos ni datos legales, que se completan después. */
  reduced?: boolean;
}

/** Los campos de una sucursal, los mismos al crearla en Configuración y desde el selector de la cabecera. */
export function BranchForm({ draft, set, replace, errors, reduced = false }: BranchFormProps) {
  const t = useAppT();
  const taxGroups = useSettingsList("taxGroups", taxGroupSchema);
  const gateways = useSettingsList("gateways", gatewaySchema);
  return (
    <>
      <Field label={t("cfg.branches.name")} required error={errors.name}>
        <Input value={draft.name} onChange={(event) => set("name", event.target.value)} aria-invalid={!!errors.name} autoComplete="off" data-testid="branches-name" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("cfg.company.country")} required error={errors.country}>
          <Select value={draft.country || undefined} onValueChange={(value) => replace(packCountryOf(value) ? applyCountry(draft, value as PackCountry, taxGroups.data?.items ?? [], gateways.data?.items ?? []) : { ...draft, country: value })}>
            <SelectTrigger aria-invalid={!!errors.country} data-testid="branches-country">
              <SelectValue placeholder={t("cfg.branches.countryPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {PACK_COUNTRIES.map((code) => (
                <SelectItem key={code} value={code}>
                  {t(COUNTRY_KEYS[code])}
                </SelectItem>
              ))}
              {draft.country && !packCountryOf(draft.country) && <SelectItem value={draft.country}>{draft.country}</SelectItem>}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("cfg.branches.state")} required error={errors.state}>
          <Input value={draft.state} onChange={(event) => set("state", event.target.value)} aria-invalid={!!errors.state} autoComplete="off" data-testid="branches-state" />
        </Field>
        <Field label={t("cfg.branches.city")} required error={errors.city}>
          <Input value={draft.city} onChange={(event) => set("city", event.target.value)} aria-invalid={!!errors.city} autoComplete="off" data-testid="branches-city" />
        </Field>
        <Field label={t("cfg.branches.zipcode")}>
          <Input value={draft.zipcode} onChange={(event) => set("zipcode", event.target.value)} autoComplete="off" inputMode="numeric" />
        </Field>
      </div>
      {packOf(draft.country)?.taxGroup && !draft.taxGroupId && (
        <Text variant="muted" data-testid="branches-pack-tax">
          {t("cfg.branches.packTax", { tax: packOf(draft.country)?.taxGroup?.name ?? "" })}
        </Text>
      )}
      <Field label={t("cfg.branches.address")}>
        <Input value={draft.address} onChange={(event) => set("address", event.target.value)} autoComplete="off" />
      </Field>
      <Field label={t("cfg.company.phone")} required error={errors.phone}>
        <PhoneInput value={draft.phone} onValueChange={(value) => set("phone", value)} defaultCountry={packCountryOf(draft.country) ?? "US"} aria-invalid={!!errors.phone} data-testid="branches-phone" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={t("cfg.business.timezone")} required>
          <Select value={draft.timezone} onValueChange={(value) => set("timezone", value)}>
            <SelectTrigger data-testid="branches-timezone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timezonesFor(draft.country, draft.timezone).map((zone) => (
                <SelectItem key={zone} value={zone}>
                  {zone.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("cfg.pricing.currencyField")} required>
          <Select value={draft.currency} onValueChange={(value) => set("currency", value)}>
            <SelectTrigger data-testid="branches-currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((currency) => (
                <SelectItem key={currency} value={currency}>
                  {currency}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("cfg.branches.language")} required>
          <Select value={draft.language} onValueChange={(value) => set("language", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((language) => (
                <SelectItem key={language.id} value={language.id}>
                  {language.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("cfg.branches.tax")} description={t("cfg.branches.taxHint")}>
          <Select value={draft.taxGroupId ?? NONE} onValueChange={(value) => set("taxGroupId", value === NONE ? null : value)}>
            <SelectTrigger data-testid="branches-tax">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>{t("cfg.branches.noTax")}</SelectItem>
              {(taxGroups.data?.items ?? []).map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.name} · {group.taxes.reduce((sum, tax) => sum + tax.percent, 0)} %
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("cfg.branches.gateway")} description={t("cfg.branches.gatewayHint")}>
          <Select value={draft.gatewayId ?? NONE} onValueChange={(value) => set("gatewayId", value === NONE ? null : value)}>
            <SelectTrigger data-testid="branches-gateway">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>{t("cfg.branches.noGateway")}</SelectItem>
              {(gateways.data?.items ?? []).filter((gateway) => gateway.id === draft.gatewayId || !packCountryOf(draft.country) || GATEWAY_COUNTRY_OK(gateway.provider, packCountryOf(draft.country) as PackCountry)).map((gateway) => (
                <SelectItem key={gateway.id} value={gateway.id}>
                  {gateway.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      {!reduced && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("cfg.company.legalName")}>
            <Input value={draft.legalName} onChange={(event) => set("legalName", event.target.value)} autoComplete="off" />
          </Field>
          <Field label={packOf(draft.country) ? t(TAX_ID_KEYS[(packOf(draft.country) as NonNullable<ReturnType<typeof packOf>>).taxIdKind].label) : t("cfg.company.identification")} error={errors.taxId}>
            <Input value={draft.taxId} onChange={(event) => set("taxId", event.target.value)} placeholder={packOf(draft.country)?.taxIdExample} aria-invalid={!!errors.taxId} autoComplete="off" data-testid="branches-taxId" />
          </Field>
        </div>
      )}
      <Field label={t("cfg.branches.googleMaps")} description={t("cfg.branches.googleMapsHint")} error={errors.googleMaps}>
        <Input type="url" inputMode="url" placeholder="https://" value={draft.googleMaps} onChange={(event) => set("googleMaps", event.target.value)} aria-invalid={!!errors.googleMaps} autoComplete="off" data-testid="branches-googleMaps" />
      </Field>
      <BranchHoursField value={draft.hours} onChange={(hours) => set("hours", hours)} error={errors.hours} />
      <Field label={t("cfg.description")}>
        <Textarea value={draft.description} onChange={(event) => set("description", event.target.value)} rows={3} />
      </Field>
      {!reduced && <CatalogGalleryField value={draft.photos} onChange={(photos) => set("photos", photos)} error={errors.photos} hint={t("cfg.branches.photosHint")} testId="branches-photos" />}
    </>
  );
}
