import { Hourglass } from "@/icons/glyphs/Hourglass";
import { useAppT } from "@/app/i18n";
import { ToolbarCountButton } from "./ToolbarCountButton";
import { WAITLIST_ZONE } from "./waitlistModel";

/** Abre y cierra la lista de espera. Lleva cuántos esperan ese día y también recibe una cita que se suelte encima. */
export function WaitlistButton({ count, pressed, onClick }: { count: number; pressed: boolean; onClick: () => void }) {
  const t = useAppT();
  return (
    <ToolbarCountButton
      icon={<Hourglass />}
      count={count}
      label={t("calendar.waitlist.buttonCount", { count })}
      className="aria-pressed:border-primary/40 aria-pressed:bg-primary/10 data-[schedule-over]:border-primary data-[schedule-over]:bg-primary/10"
      onClick={onClick}
      aria-pressed={pressed}
      data-schedule-dropzone={WAITLIST_ZONE}
      data-testid="calendar-waitlist"
    />
  );
}
