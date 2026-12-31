import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { Badge } from "@/components/ui/badge";
import { ThemaIcon } from "@/icons";
import { OUTAGE_ALERT_MS } from "./agendaLive";

/**
 * La agenda no se está actualizando: primero en voz baja, junto a la hora; si el corte pasa de dos minutos,
 * un aviso, una sola vez. Se va solo cuando una petición vuelve a funcionar.
 */
export function ConnectionNotice({ offline }: { offline: boolean }) {
  const t = useAppT();
  const alertRef = React.useRef<() => void>(() => {});
  React.useEffect(() => {
    alertRef.current = () => toast.warning(t("calendar.offline.title"), { description: t("calendar.offline.hint") });
  });
  React.useEffect(() => {
    if (!offline) return;
    const timer = setTimeout(() => alertRef.current(), OUTAGE_ALERT_MS);
    return () => clearTimeout(timer);
  }, [offline]);
  if (!offline) return null;
  return (
    <Badge variant="warning" role="status" className="h-8 gap-1.5 px-2" title={t("calendar.offline.hint")} data-testid="calendar-offline">
      <ThemaIcon name="offline" size="sm" /> {t("calendar.offline.short")}
    </Badge>
  );
}
