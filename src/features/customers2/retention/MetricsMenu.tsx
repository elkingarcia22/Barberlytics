import * as React from "react";
import { CalendarClock, MessageCircleReply, Route, Scissors, Sparkles, Users } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import { IconTile, type IconTileProps } from "@/components/utility";
import type { MetricsSectionId } from "./metricsSections";


const SECTION_KEYS: Readonly<Record<MetricsSectionId, AppMessageKey>> = {
  clientela: "book.met.tab.clientela",
  hoy: "book.ret.tab.today",
  nuevos: "book.ret.tab.newcomers",
  camino: "book.ret.tab.journey",
  barberos: "book.ret.tab.barbers",
  seguimiento: "book.met.tab.followUps",
};

const SECTION_ICON: Readonly<Record<MetricsSectionId, { icon: React.ReactNode; tone: NonNullable<IconTileProps["tone"]> }>> = {
  clientela: { icon: <Users />, tone: "primary" },
  hoy: { icon: <CalendarClock />, tone: "warning" },
  nuevos: { icon: <Sparkles />, tone: "positive" },
  camino: { icon: <Route />, tone: "info" },
  barberos: { icon: <Scissors />, tone: "neutral" },
  seguimiento: { icon: <MessageCircleReply />, tone: "primary" },
};

/** Los grupos del menú: la clientela, lo que era Retención y el seguimiento. */
const GROUPS: readonly { label: AppMessageKey | null; items: readonly MetricsSectionId[] }[] = [
  { label: null, items: ["clientela"] },
  { label: "book.met.group.retention", items: ["hoy", "nuevos", "camino", "barberos"] },
  { label: "book.met.group.followUps", items: ["seguimiento"] },
];

/**
 * El menú de Métricas, a la izquierda y fijo mientras la vista de la derecha se desplaza: el mismo de las reglas del
 * seguimiento (una fila con su icono por vista). En pantallas angostas se vuelve una fila que se desplaza de lado.
 */
export function MetricsMenu({ section, onSelect }: { section: MetricsSectionId; onSelect: (id: MetricsSectionId) => void }) {
  const t = useAppT();
  return (
    <nav aria-label={t("nav.clients2.metrics")} className="min-w-0 lg:sticky lg:top-0 lg:self-start" data-testid="metrics-menu">
      <div role="radiogroup" aria-label={t("nav.clients2.metrics")} className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:gap-4 lg:overflow-visible lg:pb-0">
        {GROUPS.map((group) => (
          <div key={group.items[0]} className="flex shrink-0 gap-1 lg:flex-col">
            {group.label && (
              <Text as="p" size="xs" tone="muted" weight="medium" className="hidden px-3 pb-1 lg:block">
                {t(group.label)}
              </Text>
            )}
            {group.items.map((id) => (
              <SelectableRow
                key={id}
                role="radio"
                checked={id === section}
                label={t(SECTION_KEYS[id])}
                onClick={() => onSelect(id)}
                leading={<IconTile icon={SECTION_ICON[id].icon} tone={SECTION_ICON[id].tone} size="sm" />}
                className="shrink-0"
              >
                <span className="truncate text-sm font-medium text-text-primary">{t(SECTION_KEYS[id])}</span>
              </SelectableRow>
            ))}
          </div>
        ))}
      </div>
    </nav>
  );
}
