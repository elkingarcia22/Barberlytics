import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { formatClock } from "@/components/scheduling";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { BranchClock } from "@/features/branches";

/** «EST», «MST»: la zona en corto, como la escribe el idioma. */
function zoneName(timeZone: string, intl: string, style: "short" | "long"): string {
  return new Intl.DateTimeFormat(intl, { timeZone, timeZoneName: style }).formatToParts(new Date()).find((part) => part.type === "timeZoneName")?.value ?? timeZone;
}

/**
 * La hora de la sede que se mira: la agenda se lee con ella aunque quien la abre esté en otra ciudad.
 * Sin zona guardada lo avisa, porque entonces manda la hora del dispositivo.
 */
export function BranchClockLabel({ clock }: { clock: BranchClock }) {
  const t = useAppT();
  const { current, formatDate } = useLocale();
  const time = formatClock(clock.now, current.intl);
  const zone = clock.timeZone;
  const hint = zone ? t("calendar.clock.hint", { day: formatDate(clock.now, { weekday: "long", day: "numeric", month: "long" }), zone: zoneName(zone, current.intl, "long") }) : t("calendar.clock.missingHint");
  if (!zone && !clock.missingZone) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant={zone ? "neutral" : "warning"} className="h-8 px-2 tabular-nums" tabIndex={0} aria-label={`${zone ? time : t("calendar.clock.missing")}. ${hint}`} data-testid="calendar-branch-clock">
          {zone ? `${time} ${zoneName(zone, current.intl, "short")}` : t("calendar.clock.missing")}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
