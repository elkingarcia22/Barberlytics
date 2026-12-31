import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { authApi } from "@/features/auth/api";
import { useLocale } from "@/i18n";

/** A quién ya se le puso su idioma en esta pestaña: después manda lo que elija. */
let appliedFor: string | null = null;

/**
 * El idioma viaja con la cuenta: al entrar se pone el guardado y, cuando la persona lo cambia (en Mi cuenta o en
 * Personalización), se guarda. Sin uno guardado queda el del navegador.
 */
export function useAccountLanguage(user: { id: string; language?: string } | null): void {
  const t = useAppT();
  const { locale, locales, setLocale } = useLocale();
  const last = React.useRef(locale);
  const userId = user?.id;
  const saved = locales.find((item) => item.id === user?.language)?.id;

  React.useEffect(() => {
    if (!userId || appliedFor === userId) return;
    appliedFor = userId;
    if (!saved || saved === last.current) return;
    last.current = saved;
    setLocale(saved);
  }, [userId, saved, setLocale]);

  React.useEffect(() => {
    if (!userId || last.current === locale) return;
    last.current = locale;
    authApi.saveLanguage(locale).catch(() => toast.error(t("account.language.failed")));
  }, [userId, locale, t]);
}
