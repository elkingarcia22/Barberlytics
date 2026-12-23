import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { useCompactViewport } from "@/lib/viewport";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemaTabs } from "@/components/navigation";
import { SettingsCard } from "../SettingsFormParts";
import { usePersonalTimeFormat, type PersonalTimeFormat } from "../personalPreferences";

/**
 * Mis preferencias: lo que cada persona ajusta para sí y no toca a nadie más.
 * Es lo único de Configuración que ve un barbero además de su usuario, así que
 * nunca le queda la pantalla vacía. El cambio se guarda al elegirlo.
 */
export function PersonalSettings() {
  const t = useAppT();
  const compact = useCompactViewport();
  const [timeFormat, setTimeFormat] = usePersonalTimeFormat();

  const pick = (id: string) => {
    const saved = setTimeFormat(id as PersonalTimeFormat);
    if (saved) toast.success(t("cfg.prefs.saved"));
    else toast.error(t("cfg.prefs.notSaved"));
  };

  const formats: { id: PersonalTimeFormat; label: string }[] = [
    { id: "business", label: t("cfg.prefs.business") },
    { id: "12h", label: t("cfg.business.format12") },
    { id: "24h", label: t("cfg.business.format24") },
  ];

  return (
    <SettingsCard title={t("cfg.prefs.title")} description={t("cfg.prefs.hint")}>
      <Field label={t("cfg.business.timeFormat")}>
        {compact ? (
          <Select value={timeFormat} onValueChange={pick}>
            <SelectTrigger data-testid="time-format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {formats.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <ThemaTabs className="mb-0" fitContent tabs={formats} activeTabId={timeFormat} onTabChange={pick} />
        )}
      </Field>
    </SettingsCard>
  );
}
