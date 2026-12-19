import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { shiftMonth } from "./income";

const MONTH: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

export interface MonthNavigatorProps {
  /** «AAAA-MM». */
  month: string;
  onMonthChange: (month: string) => void;
  /** El último mes que se puede mirar; sin él se avanza libre. */
  max?: string;
  className?: string;
  /** El del mes escrito es el mismo con `-label`. */
  testId?: string;
}

/** El mes que se mira en Gastos, con sus flechas: el mismo en la lista, en Por pagar y en el estado de resultados. */
export function MonthNavigator({ month, onMonthChange, max, className, testId }: MonthNavigatorProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <div className={cn("flex shrink-0 items-center gap-2", className)} role="group" aria-label={t("expenses.monthAria")} data-testid={testId}>
      <Button variant="outline" size="icon-sm" onClick={() => onMonthChange(shiftMonth(month, -1))} aria-label={t("metrics.period.previous")}>
        <ChevronLeft />
      </Button>
      <Text weight="semibold" className="min-w-36 text-center first-letter:uppercase" data-testid={testId && `${testId}-label`}>
        {formatDate(new Date(`${month}-15T12:00:00`), MONTH)}
      </Text>
      <Button variant="outline" size="icon-sm" onClick={() => onMonthChange(shiftMonth(month, 1))} disabled={max !== undefined && month >= max} aria-label={t("metrics.period.next")}>
        <ChevronRight />
      </Button>
    </div>
  );
}
