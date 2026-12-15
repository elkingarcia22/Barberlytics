import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Text } from "@/components/typography";
import { Progress } from "@/components/ui/progress";
import { RetentionCard } from "../retention/retentionShared";
import type { ThemeCount } from "./satisfactionModel";
import { THEME_KEYS } from "./satisfactionLabels";
import type { SatisfactionTheme } from "./satisfactionTypes";

/*
 * Lo que más mencionan, para el Resumen de Fidelización. Las cifras de la encuesta y cómo califican a cada barbero
 * viven en el Resumen (`features/loyalty/summary`); Satisfacción es la lista de respuestas.
 */

export interface SatisfactionThemesProps {
  good: readonly ThemeCount[];
  bad: readonly ThemeCount[];
  active: SatisfactionTheme | null;
  onPick: (theme: SatisfactionTheme | null) => void;
}

/** Lo que más gusta y lo que más molesta, de lo que escriben; tocar un tema filtra las respuestas. */
export function SatisfactionThemes({ good, bad, active, onPick }: SatisfactionThemesProps) {
  const t = useAppT();
  const empty = good.length === 0 && bad.length === 0;
  return (
    <RetentionCard title={t("book.sat.themes.title")} description={t("book.sat.themes.hint")} testId="satisfaction-themes">
      {empty ? (
        <Text size="sm" tone="muted">
          {t("book.sat.themes.none")}
        </Text>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <ThemeColumn title={t("book.sat.themes.good")} rows={good} tone="good" active={active} onPick={onPick} />
          <ThemeColumn title={t("book.sat.themes.bad")} rows={bad} tone="bad" active={active} onPick={onPick} />
        </div>
      )}
    </RetentionCard>
  );
}

function ThemeColumn({ title, rows, tone, active, onPick }: { title: string; rows: readonly ThemeCount[]; tone: "good" | "bad"; active: SatisfactionTheme | null; onPick: (theme: SatisfactionTheme | null) => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const max = Math.max(1, ...rows.map((row) => row[tone]));
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Text as="span" size="xs" weight="medium" tone="muted">
        {title}
      </Text>
      {rows.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.sat.themes.nothing")}
        </Text>
      ) : (
        <ul className="flex flex-col gap-1">
          {rows.map((row) => {
            const pressed = active === row.id;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => onPick(pressed ? null : row.id)}
                  className={`flex w-full flex-col gap-1.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-fast hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${pressed ? "bg-muted" : ""}`}
                >
                  <span className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-text-primary">{t(THEME_KEYS[row.id])}</span>
                    <span className="tabular-nums text-text-muted">{formatNumber(row[tone])}</span>
                  </span>
                  <Progress value={(row[tone] / max) * 100} className={`h-1.5 ${tone === "good" ? "[&>*]:bg-brand" : "[&>*]:bg-status-negative"}`} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
