import { CalendarClock, Gauge, Repeat, Trophy } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { InfoCard, InfoRow } from "@/features/team/teamShared";
import { STAGE_KEYS } from "../bookModel";
import type { Forecast, ForecastMark, Predictability } from "../journey";
import type { BookRow } from "../types";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

const MARK_STYLE: Readonly<Record<ForecastMark["kind"], { key: AppMessageKey; dot: string }>> = {
  due: { key: "book.v2.forecast.markDue", dot: "bg-info" },
  late: { key: "book.v2.forecast.markLate", dot: "bg-warning/70" },
  slipping: { key: "book.v2.forecast.markSlipping", dot: "bg-warning" },
  lost: { key: "book.v2.forecast.markLost", dot: "bg-destructive" },
};

const PREDICTABILITY_KEYS: Readonly<Record<Predictability, { title: AppMessageKey; hint: AppMessageKey }>> = {
  steady: { title: "book.v2.forecast.steady", hint: "book.v2.forecast.steadyHint" },
  variable: { title: "book.v2.forecast.variable", hint: "book.v2.forecast.variableHint" },
  unknown: { title: "book.v2.forecast.unknown", hint: "book.v2.forecast.unknownHint" },
};

/**
 * «Lo que viene»: lo que se puede esperar del cliente si nada cambia. Sale de su ritmo y de las reglas del motor —no de
 * la IA—: cuándo se le espera, en qué fecha pasaría a tarde o a perdido si no vuelve, cuándo subiría de etapa y qué
 * tan fiable es todo eso. Si ya tiene cita, lo dice primero.
 */
export function ProfileForecast({ row, forecast, nameOf, avgTicket, showMoney, formatMoney, now }: { row: BookRow; forecast: Forecast; now: Date; nameOf: (id: string | null) => string | null; avgTicket: number | null; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const next = row.state.nextAppointment;
  const date = (iso: string) => formatDate(new Date(iso), DATE);
  if (!forecast.expectedAt) {
    return (
      <InfoCard title={t("book.v2.forecast.title")} description={t("book.v2.forecast.hint")}>
        <p className="text-sm text-text-secondary">{t("book.v2.forecast.empty")}</p>
      </InfoCard>
    );
  }
  const predictability = PREDICTABILITY_KEYS[forecast.predictability];
  return (
    <InfoCard title={t("book.v2.forecast.title")} description={t("book.v2.forecast.hint")}>
      <div data-testid="profile-v2-forecast">
        <p className="text-base font-semibold text-text-primary">
          {next ? t("book.v2.forecast.booked", { date: date(next.start), barber: nameOf(next.barberId) ?? "—" }) : new Date(forecast.expectedAt).getTime() < now.getTime() ? t("book.v2.forecast.expectedPast", { date: date(forecast.expectedAt) }) : t("book.v2.forecast.expected", { date: date(forecast.expectedAt) })}
        </p>
        {!next && forecast.marks.length > 0 && (
          <ol className="mt-3 flex flex-col gap-2" aria-label={t("book.v2.forecast.marksLabel")}>
            {forecast.marks.map((mark) => (
              <li key={mark.kind} className="flex items-center gap-2.5 text-sm">
                <span aria-hidden className={cn("size-2 shrink-0 rounded-full", MARK_STYLE[mark.kind].dot)} />
                <span className="flex-1 text-text-secondary">{t(MARK_STYLE[mark.kind].key)}</span>
                <span className="tabular-nums text-text-primary">{date(mark.at)}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-3 border-t border-border/60">
          {forecast.nextStage && (
            <InfoRow icon={<Trophy />} label={t("book.v2.forecast.nextStage", { left: formatNumber(forecast.nextStage.visitsLeft), stage: t(STAGE_KEYS[forecast.nextStage.stage]) })}>
              {forecast.nextStage.at ? t("book.v2.forecast.nextStageAt", { date: date(forecast.nextStage.at) }) : t("book.v2.forecast.nextStageNoDate")}
            </InfoRow>
          )}
          {forecast.visitsPerYear !== null && (
            <InfoRow icon={<Repeat />} label={t("book.v2.forecast.year", { count: formatNumber(forecast.visitsPerYear) })}>
              {showMoney && avgTicket !== null ? t("book.v2.forecast.yearValue", { value: formatMoney(forecast.visitsPerYear * avgTicket) }) : t("book.v2.forecast.yearHint")}
            </InfoRow>
          )}
          <InfoRow icon={forecast.predictability === "unknown" ? <CalendarClock /> : <Gauge />} label={t(predictability.title)}>
            {t(predictability.hint)}
          </InfoRow>
        </div>
      </div>
    </InfoCard>
  );
}
