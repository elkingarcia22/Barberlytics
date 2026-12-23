import { LogIn } from "@/icons/glyphs/LogIn";
import { LogOut } from "@/icons/glyphs/LogOut";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { AccountSheetRow } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { useBranchId } from "../teamUtils";
import { useClockAction, useClockStatus } from "./operationsApi";

const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
/** Quien ficha: los empleados. El dueño y el barbero de renta llevan su propio tiempo. */
const CLOCKS = ["admin", "recepcion", "barbero-comision"];

/** El turno de quien mira y cómo marcarlo. `null` si no ficha o si aún no se sabe. */
function useClock() {
  const t = useAppT();
  const { formatDate } = useLocale();
  const access = useAccess();
  const branchId = useBranchId();
  const enabled = CLOCKS.includes(access.role);
  const status = useClockStatus(branchId, enabled);
  const action = useClockAction(branchId);
  if (!enabled || !status.data?.canClock) return null;
  const run = (next: "in" | "out") =>
    action.mutate(next, {
      onSuccess: () => toast.success(t(next === "in" ? "team.clock.inDone" : "team.clock.outDone", { time: formatDate(new Date(), TIME) })),
      onError: (error) => toast.error(describeError(error).description),
    });
  return { open: status.data.open, shift: status.data.shift, isPending: action.isPending, run };
}

/** Fichar en pantalla chica: una fila en la hoja de la cuenta. */
export function ClockInRow() {
  const t = useAppT();
  const { formatDate } = useLocale();
  const clock = useClock();
  if (!clock) return null;
  const { open, shift } = clock;
  return open ? (
    <AccountSheetRow icon={<LogOut />} label={t("team.clock.outAria", { time: formatDate(new Date(open.clockIn), TIME) })} disabled={clock.isPending} onSelect={() => clock.run("out")} />
  ) : (
    <AccountSheetRow icon={<LogIn />} label={t("team.clock.in")} description={shift ? t("team.clock.shift", { start: shift.start, end: shift.end }) : undefined} disabled={clock.isPending} onSelect={() => clock.run("in")} />
  );
}

/**
 * Fichar desde la cabecera: «Marcar entrada» y, ya en turno, «Salida» con la hora de entrada. Solo para quien ficha; el
 * servidor vuelve a mirarlo. Lo que se marca lo ve gerencia en Horas de trabajo › Fichajes.
 */
export function ClockInButton() {
  const t = useAppT();
  const { formatDate } = useLocale();
  const clock = useClock();
  if (!clock) return null;
  const { open, shift, run } = clock;

  return open ? (
    <Button size="sm" variant="outline" onClick={() => run("out")} disabled={clock.isPending} aria-label={t("team.clock.outAria", { time: formatDate(new Date(open.clockIn), TIME) })} data-testid="clock-out">
      <LogOut /> <span className="hidden sm:inline">{t("team.clock.out", { time: formatDate(new Date(open.clockIn), TIME) })}</span>
    </Button>
  ) : (
    <Button size="sm" onClick={() => run("in")} disabled={clock.isPending} aria-label={t("team.clock.in")} title={shift ? t("team.clock.shift", { start: shift.start, end: shift.end }) : undefined} data-testid="clock-in">
      <LogIn /> <span className="hidden sm:inline">{t("team.clock.in")}</span>
    </Button>
  );
}
