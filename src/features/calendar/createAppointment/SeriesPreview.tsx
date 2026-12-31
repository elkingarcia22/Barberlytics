import { format, parseISO } from "date-fns";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { Text } from "@/components/typography";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ThemaIcon } from "@/icons";
import type { SeriesProblem } from "../types";
import type { CreateDraft } from "./useCreateDraft";

const PROBLEM_KEYS: Record<SeriesProblem, AppMessageKey> = {
  hours: "calendar.createV.series.hours",
  busy: "calendar.createV.series.busy",
  block: "calendar.createV.series.block",
  resource: "calendar.createV.series.resource",
};
/** Cuántas fechas omitidas se nombran; el resto se cuenta. */
const MAX_LISTED = 5;

/**
 * Lo que va a pasar con una cita que se repite, antes de guardarla: cuántas quedan y qué fechas
 * se omiten, con su razón. Una fecha omitida no cambia de hora: se busca a mano.
 */
export function SeriesPreview({ draft }: { draft: CreateDraft }) {
  const t = useAppT();
  const { locale } = useLocale();
  const { series } = draft;
  if (!series) return null;
  const day = (date: string) => format(parseISO(date), "EEE d 'de' MMM", { locale: calendarLocale(locale) });
  const name = draft.barber?.name.split(" ")[0] ?? "";
  if (series.noHours) {
    return (
      <Alert variant="destructive" data-testid="create-series">
        <ThemaIcon name="error" />
        <AlertTitle>{t("calendar.createV.series.noHoursTitle", { name })}</AlertTitle>
        <AlertDescription>{t("calendar.createV.series.noHours")}</AlertDescription>
      </Alert>
    );
  }
  const skipped = series.items.flatMap((item) => (item.problem ? [{ date: item.date, problem: item.problem }] : []));
  if (skipped.length === 0) {
    return (
      <Text size="sm" tone="muted" className="flex items-center gap-1.5" data-testid="create-series">
        <ThemaIcon name="check" size="sm" tone="positive" />
        {t("calendar.createV.series.allFit", { count: series.creates, last: day(series.items[series.items.length - 1].date) })}
      </Text>
    );
  }
  return (
    <Alert variant="warning" data-testid="create-series">
      <ThemaIcon name="warning" />
      <AlertTitle>{t("calendar.createV.series.someTitle", { creates: series.creates, total: series.total })}</AlertTitle>
      <AlertDescription>
        <ul className="flex flex-col gap-0.5">
          {skipped.slice(0, MAX_LISTED).map((item) => (
            <li key={item.date}>
              <span className="inline-block font-medium first-letter:uppercase">{day(item.date)}</span>: {t(PROBLEM_KEYS[item.problem], { name })}
            </li>
          ))}
          {skipped.length > MAX_LISTED && <li>{t("calendar.createV.series.more", { count: skipped.length - MAX_LISTED })}</li>}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
