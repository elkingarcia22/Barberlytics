import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { useAccess, isBarberRole } from "@/features/access";
import { AccountDataCard } from "@/features/account/AccountDataCard";
import { BrowserNoticesCard } from "@/features/account/BrowserNoticesCard";
import { CalendarFeedCard } from "@/features/account/CalendarFeedCard";
import { useAuth } from "@/features/auth/useAuth";
import { useLocale, type LocaleId } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemaTabs } from "@/components/navigation";
import { SettingsCard } from "../SettingsFormParts";
import { usePersonalTimeFormat, type PersonalTimeFormat } from "../personalPreferences";

/**
 * Mi cuenta: los datos de quien entró y lo que ajusta para sí —idioma, hora, su agenda en otro calendario y los
 * avisos de este navegador—; no toca a nadie más.
 * Es lo único de Configuración que ve un barbero además de su usuario, así que
 * nunca le queda la pantalla vacía. El cambio se guarda al elegirlo.
 */
export function PersonalSettings() {
  const t = useAppT();
  const compact = useCompactViewport();
  const [timeFormat, setTimeFormat] = usePersonalTimeFormat();

  const { user } = useAuth();
  const { locale, locales, setLocale } = useLocale();
  const access = useAccess();
  // Mirando como otro rol no se toca la cuenta de nadie: solo se ve cómo es la pantalla.
  const isOwnAccount = !access.previewing;
  const attends = isOwnAccount && (isBarberRole(access.role) || Boolean(user?.profiles?.some(isBarberRole)));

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
    <div className="space-y-section">
    {user && isOwnAccount && <AccountDataCard user={user} showPlan={access.role === "owner"} />}
    <SettingsCard title={t("account.language.title")} description={t("account.language.hint")}>
      <ThemaTabs className="mb-0" fitContent tabs={locales.map((item) => ({ id: item.id, label: item.nativeName }))} activeTabId={locale} onTabChange={(id) => setLocale(id as LocaleId)} />
    </SettingsCard>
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
    {attends && <CalendarFeedCard />}
    {user && isOwnAccount && <BrowserNoticesCard userId={user.id} />}
    </div>
  );
}
