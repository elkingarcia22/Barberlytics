import { Hourglass } from "@/icons/glyphs/Hourglass";
import { useAppT } from "@/app/i18n";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WAITLIST_ZONE } from "./waitlistModel";

/** Abre y cierra la lista de espera. Lleva cuántos esperan ese día y también recibe una cita que se suelte encima. */
export function WaitlistButton({ count, pressed, onClick }: { count: number; pressed: boolean; onClick: () => void }) {
  const t = useAppT();
  const label = t("calendar.waitlist.buttonCount", { count });
  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1.5 aria-pressed:border-primary/40 aria-pressed:bg-primary/10 data-[schedule-over]:border-primary data-[schedule-over]:bg-primary/10"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      data-schedule-dropzone={WAITLIST_ZONE}
      data-testid="calendar-waitlist"
    >
      <Hourglass /> <span className="max-xl:hidden">{t("calendar.waitlist.button")}</span>
      {count > 0 && (
        <Badge variant="secondary" className="tabular-nums">
          {count}
        </Badge>
      )}
    </Button>
  );
}
