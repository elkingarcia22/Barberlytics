import { Building2 } from "@/icons/glyphs/Building2";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { IconTile } from "@/components/utility";
import { BranchDetailDrawer } from "./BranchDetailDrawer";
import { BranchForm } from "./BranchForm";
import { EMPTY_BRANCH, validateBranch } from "./branchDraft";
import { SettingsList } from "../SettingsListParts";
import { useSettingsSection } from "../settingsQueries";
import { branchSchema, pricingSchema, type Branch, type BranchInput } from "../settingsTypes";
import { packCountryOf } from "../countryPack";

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" };

const toDraft = ({ name, legalName, taxId, country, state, city, address, zipcode, phone, currency, language, timezone, taxGroupId, gatewayId, description, googleMaps, photos, hours }: Branch): BranchInput => ({
  name, legalName, taxId, country: packCountryOf(country) ?? country, state, city, address, zipcode, phone, currency, language, timezone, taxGroupId, gatewayId, description, googleMaps, photos, hours,
});

/**
 * Sucursales: los locales del negocio. La lista dice dónde está cada uno y cuánta gente trabaja ahí; tocar una
 * abre su ficha, con sus clientes, su equipo y la licencia, y desde ahí se edita, se desactiva o se borra
 * —escribiendo su nombre, porque se lleva sus ajustes—.
 */
export function BranchesSettings() {
  const t = useAppT();
  const { formatDate } = useLocale();
  // Una sucursal nueva nace con la moneda de Precios; después cada una tiene la suya.
  const pricing = useSettingsSection("pricing", pricingSchema);

  return (
    <SettingsList<Branch, BranchInput>
      list="branches"
      schema={branchSchema}
      icon="building"
      drawerSize="lg"
      labelOf={(item) => item.name}
      searchText={(item) => [item.id, item.name, item.legalName, item.country, item.state, item.city, item.address].join(" ")}
      searchPlaceholder={t("cfg.branches.search")}
      renderRow={(item) => ({
        leading: item.photos[0] ? <img src={item.photos[0]} alt="" className="size-9 rounded-lg object-cover" /> : <IconTile icon={<Building2 />} tone="primary" />,
        description: [item.address, item.city, item.state].filter(Boolean).join(", "),
        meta: (
          // La fecha en que se creó no cabe junto al nombre en un teléfono y se ve al abrirla.
          <span className="whitespace-nowrap">
            {t("cfg.branches.team", { count: item.teamSize ?? 0 })}
            <span className="max-lg:hidden"> · {formatDate(new Date(item.createdAt), DATE_OPTIONS)}</span>
          </span>
        ),
        badge: <StatusBadge status={item.status === "active" ? "active" : "inactive"} label={t(item.status === "active" ? "cfg.active" : "cfg.inactive")} />,
      })}
      renderDetail={({ item, onClose, onEdit, onRemove }) => <BranchDetailDrawer branch={item} onClose={onClose} onEdit={onEdit} onRemove={onRemove} />}
      removeConfirmation={(item) => item.name}
      emptyDraft={{ ...EMPTY_BRANCH, currency: pricing.data?.currency ?? EMPTY_BRANCH.currency }}
      toDraft={toDraft}
      validate={(draft) => validateBranch(draft, t)}
      messages={{
        count: (count) => t("cfg.branches.count", { count }),
        add: t("cfg.branches.add"),
        emptyTitle: t("cfg.branches.emptyTitle"),
        emptyHint: t("cfg.branches.emptyHint"),
        createTitle: t("cfg.branches.add"),
        editTitle: t("cfg.branches.editTitle"),
        formHint: t("cfg.branches.formHint"),
        created: t("cfg.branches.created"),
        saved: t("cfg.saved"),
        removed: t("cfg.branches.removed"),
        removeTitle: (label) => t("cfg.removeTitle", { name: label }),
        removeHint: t("cfg.branches.removeHint"),
        editAria: (label) => t("cfg.editAria", { name: label }),
        removeAria: (label) => t("cfg.removeAria", { name: label }),
      }}
      renderForm={({ draft, set, replace, errors }) => <BranchForm draft={draft} set={set} replace={replace} errors={errors} />}
    />
  );
}
