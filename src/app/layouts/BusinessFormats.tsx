import type * as React from "react";
import { useActiveBranchId } from "@/features/branches";
import { FormatProvider } from "@/i18n";
import { usePersonalTimeFormat } from "@/features/settings/personalPreferences";
import { useSettingsSection } from "@/features/settings/settingsQueries";
import { businessSchema } from "@/features/settings/settingsTypes";

/**
 * El formato de hora y el inicio de semana que manda en la sucursal activa (Configuración › Negocio), aplicados a toda la
 * app. Quien prefiera otra hora la cambia en Mi cuenta y gana la suya. Mientras cargan, los del idioma.
 */
export function BusinessFormats({ children }: { children: React.ReactNode }) {
  const [personal] = usePersonalTimeFormat();
  const business = useSettingsSection("business", businessSchema, useActiveBranchId()).data;
  return (
    <FormatProvider timeFormat={personal === "business" ? business?.timeFormat : personal} weekStartsOn={business ? (business.weekStart === "sunday" ? 0 : 1) : undefined}>
      {children}
    </FormatProvider>
  );
}
