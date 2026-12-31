import * as React from "react";
import { useAppT } from "@/app/i18n";
import { ColorPicker } from "@/components/forms";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { COLOR_FAMILY_KEYS, SERVICE_COLORS } from "./serviceColors";

export interface ServiceColorFieldProps {
  /** Uno de `SERVICE_COLORS`, o `null` para el automático. */
  value: string | null;
  onChange: (value: string | null) => void;
  error?: string;
}

/** El color de las citas de este servicio en la agenda: el automático o uno de los 30 de la lista. */
export function ServiceColorField({ value, onChange, error }: ServiceColorFieldProps) {
  const t = useAppT();
  const id = React.useId();
  const swatches = React.useMemo(() => SERVICE_COLORS.map((color) => ({ color: color.hex, label: t(COLOR_FAMILY_KEYS[color.family], { tone: color.tone }) })), [t]);
  return (
    <section className="space-y-3" aria-labelledby={id} data-testid="service-form-color">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Text id={id} variant="label">
            {t("services.form.color")}
          </Text>
          <Text variant="muted">{t("services.form.colorHint")}</Text>
        </div>
        <Button type="button" size="xs" variant={value === null ? "secondary" : "outline"} aria-pressed={value === null} onClick={() => onChange(null)} data-testid="service-form-color-auto">
          {t("services.color.auto")}
        </Button>
      </div>
      <ColorPicker spectrum={false} value={value ?? ""} onChange={onChange} swatches={swatches} swatchesLabel={t("services.form.colorList")} />
      {error && (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      )}
    </section>
  );
}
