import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { NO_TAX_GROUP } from "@/features/branches/tax";
import { useSettingsList } from "@/features/settings/settingsQueries";
import { taxTotal } from "@/features/settings/sections/settingsMath";
import { taxGroupSchema } from "@/features/settings/settingsTypes";

/** El impuesto de un servicio o producto, tal como llega del servidor. */
export interface CatalogTax {
  taxGroupId?: string | null;
  taxRate: number | null;
}

export interface TaxOption {
  id: string;
  label: string;
}

export interface CatalogTaxTexts {
  /** Los impuestos de Configuración, cada uno con lo que suma. */
  options: readonly TaxOption[];
  isError: boolean;
  /** Con nombre: «Tasa especial · 8%», «El de la sucursal» o «Sin impuesto». */
  nameOf: (item: CatalogTax) => string;
  /** Bajo el precio: «Más 8% de impuesto». */
  captionOf: (item: CatalogTax) => string;
}

/** Los impuestos de Configuración › Impuestos y cómo se lee el de un servicio o producto. */
export function useCatalogTax(): CatalogTaxTexts {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const query = useSettingsList("taxGroups", taxGroupSchema);
  return React.useMemo(() => {
    const percent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 2 })}%`;
    const options = (query.data?.items ?? []).map((group) => ({ id: group.id, label: `${group.name} · ${percent(taxTotal(group))}` }));
    return {
      options,
      isError: query.isError,
      nameOf: ({ taxGroupId, taxRate }) => {
        if (taxGroupId === NO_TAX_GROUP) return t("catalog.taxNone");
        if (taxRate === null) return t("catalog.taxBranch");
        return options.find((option) => option.id === taxGroupId)?.label ?? percent(taxRate);
      },
      captionOf: ({ taxRate }) => (taxRate === null ? t("catalog.taxBranchCaption") : taxRate === 0 ? t("catalog.taxNone") : t("catalog.taxPlus", { rate: percent(taxRate) })),
    };
  }, [formatNumber, query.data, query.isError, t]);
}
