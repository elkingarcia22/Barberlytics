import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { RetentionCard } from "../retention/retentionShared";
import { OpenTile } from "../v2/profileActions";
import { deltaOf, type BarberSatisfaction, type SatisfactionSummary, type ThemeCount } from "./satisfactionModel";
import { THEME_KEYS } from "./satisfactionLabels";
import type { SatisfactionTheme } from "./satisfactionTypes";

/** Desde qué NPS se lee como bueno o como excelente (la escala habitual del NPS). */
const NPS_GOOD = 0;
const NPS_GREAT = 50;
/** Cuántos barberos se ven antes de «Ver todos». */
const BARBERS_SHOWN = 6;

export interface SatisfactionCardsProps {
  current: SatisfactionSummary;
  previous: SatisfactionSummary;
  days: number;
  onOpenAttention: () => void;
}

/** La fila de cifras: cómo califican, si nos recomendarían, cuántos contestan y cuántas malas esperan a alguien. */
export function SatisfactionCards({ current, previous, days, onOpenAttention }: SatisfactionCardsProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signed = (value: number) => `${value > 0 ? "+" : ""}${formatNumber(value)}`;
  const averageDelta = deltaOf(current.average, previous.average);
  const npsDelta = deltaOf(current.nps, previous.nps);
  const compare = t("book.sat.card.compare", { days: formatNumber(days) });
  const npsTone = current.nps === null ? "neutral" : current.nps >= NPS_GREAT ? "positive" : current.nps >= NPS_GOOD ? "brand" : "negative";
  const attention = (
    <MetricCard
      label={t("book.sat.card.attention")}
      value={formatNumber(current.open)}
      caption={current.open === 0 ? t("book.sat.card.attentionNone") : t("book.sat.card.attentionCaption", { low: formatNumber(current.low) })}
      hint={t("book.sat.card.attentionHint")}
      icon={current.open === 0 ? "success" : "warning"}
      tone={current.open === 0 ? "positive" : "warning"}
    />
  );
  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="satisfaction-cards">
      <MetricCard
        label={t("book.sat.card.average")}
        value={current.average === null ? "—" : `${one(current.average)} ★`}
        caption={current.csat === null ? t("book.sat.card.noAnswers") : t("book.sat.card.averageCaption", { csat: formatNumber(current.csat) })}
        hint={t("book.sat.card.averageHint")}
        icon="star"
        {...(averageDelta !== null ? { delta: averageDelta, deltaLabel: `${averageDelta > 0 ? "+" : ""}${one(averageDelta)}` } : {})}
        chart={current.csat === null ? undefined : <MetricRing value={current.csat} label={`${formatNumber(current.csat)}%`} ariaLabel={t("book.sat.card.csatAria", { csat: formatNumber(current.csat) })} />}
      />
      <MetricCard
        label={t("book.sat.card.nps")}
        value={current.nps === null ? "—" : signed(current.nps)}
        caption={current.npsCount === 0 ? t("book.sat.card.noAnswers") : t("book.sat.card.npsCaption", { promoters: formatNumber(current.promoters), passives: formatNumber(current.passives), detractors: formatNumber(current.detractors) })}
        hint={t("book.sat.card.npsHint")}
        icon="thumbsUp"
        tone={npsTone}
        {...(npsDelta !== null ? { delta: npsDelta, deltaLabel: signed(npsDelta) } : {})}
        chart={current.npsCount === 0 ? undefined : <NpsBar summary={current} />}
        chartPlacement="bottom"
      />
      <MetricCard
        label={t("book.sat.card.response")}
        value={current.responseRate === null ? "—" : `${formatNumber(current.responseRate)} %`}
        caption={t("book.sat.card.responseCaption", { count: formatNumber(current.count), sent: formatNumber(current.sent) })}
        hint={t("book.sat.card.responseHint")}
        icon="survey"
        tone="neutral"
      />
      {current.open > 0 ? (
        <OpenTile label={`${t("book.act.seeDetail")}: ${t("book.sat.card.attention")}`} onOpen={onOpenAttention} testId="satisfaction-attention">
          {attention}
        </OpenTile>
      ) : (
        <div data-testid="satisfaction-attention">{attention}</div>
      )}
      <span className="sr-only">{compare}</span>
    </div>
  );
}

/** Promotores, neutrales y detractores en una sola barra, cada uno con su color de estado. */
function NpsBar({ summary }: { summary: SatisfactionSummary }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const total = summary.npsCount;
  const parts = [
    { id: "promoter", count: summary.promoters, className: "bg-status-positive" },
    { id: "passive", count: summary.passives, className: "bg-muted-foreground/40" },
    { id: "detractor", count: summary.detractors, className: "bg-status-negative" },
  ];
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted" role="img" aria-label={t("book.sat.card.npsBarAria", { promoters: formatNumber(summary.promoters), passives: formatNumber(summary.passives), detractors: formatNumber(summary.detractors) })}>
      {parts.map((part) => (part.count === 0 ? null : <span key={part.id} className={part.className} style={{ width: `${(part.count / total) * 100}%` }} />))}
    </div>
  );
}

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
                  <Progress value={(row[tone] / max) * 100} className={`h-1.5 ${tone === "good" ? "[&>*]:bg-status-positive" : "[&>*]:bg-status-negative"}`} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export interface SatisfactionBarbersProps {
  rows: readonly BarberSatisfaction[];
  avatars: ReadonlyMap<string, string | null>;
  active: string | null;
  onPick: (barberId: string | null) => void;
}

/** Cómo le va a cada barbero en el plazo; tocar uno filtra las respuestas por él. */
export function SatisfactionBarbers({ rows, avatars, active, onPick }: SatisfactionBarbersProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const [expanded, setExpanded] = React.useState(false);
  // El elegido se ve siempre, aunque quede fuera de los primeros.
  const shown = expanded ? rows : rows.filter((row, index) => index < BARBERS_SHOWN || (row.barberId ?? "") === active);
  return (
    <RetentionCard title={t("book.sat.barbers.title")} description={t("book.sat.barbers.hint")} testId="satisfaction-barbers">
      {rows.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.sat.card.noAnswers")}
        </Text>
      ) : (
        <ListItemGroup>
          {shown.map((row) => {
            const id = row.barberId ?? "";
            const pressed = active === id;
            return (
              <ListItem
                key={id}
                leading={<CustomerAvatar name={row.name} avatarUrl={avatars.get(id) ?? null} />}
                title={row.name}
                description={[
                  row.average === null ? null : `${one(row.average)} ★`,
                  row.nps === null ? null : t("book.sat.barbers.nps", { nps: `${row.nps > 0 ? "+" : ""}${formatNumber(row.nps)}` }),
                  t("book.sat.barbers.count", { count: formatNumber(row.count) }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                actions={row.open > 0 ? <Badge variant="warning">{t("book.sat.barbers.open", { count: formatNumber(row.open) })}</Badge> : undefined}
                selected={pressed}
                onClick={() => onPick(pressed ? null : id)}
              />
            );
          })}
          {rows.length > BARBERS_SHOWN && (
            <Button size="sm" variant="ghost" className="self-start" onClick={() => setExpanded((value) => !value)}>
              {expanded ? t("book.sat.barbers.less") : t("book.sat.barbers.all", { count: formatNumber(rows.length) })}
            </Button>
          )}
        </ListItemGroup>
      )}
    </RetentionCard>
  );
}
