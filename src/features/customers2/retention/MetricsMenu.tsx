import type { GlyphIcon } from "@/icons/glyphs";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { MessageCircleReply } from "@/icons/glyphs/MessageCircleReply";
import { Route } from "@/icons/glyphs/Route";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Users } from "@/icons/glyphs/Users";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { OptionTile } from "@/components/selection";
import type { MetricsSectionId } from "./metricsSections";


const SECTION_KEYS: Readonly<Record<MetricsSectionId, AppMessageKey>> = {
  clientela: "book.met.tab.clientela",
  hoy: "book.ret.tab.today",
  nuevos: "book.ret.tab.newcomers",
  camino: "book.ret.tab.journey",
  barberos: "book.ret.tab.barbers",
  seguimiento: "book.met.tab.followUps",
};

const SECTION_ICON: Readonly<Record<MetricsSectionId, GlyphIcon>> = {
  clientela: Users,
  hoy: CalendarClock,
  nuevos: Sparkles,
  camino: Route,
  barberos: Scissors,
  seguimiento: MessageCircleReply,
};

/** Las vistas en el orden en que se leen: la clientela, lo que era Retención y el seguimiento. */
const ORDER: readonly MetricsSectionId[] = ["clientela", "hoy", "nuevos", "camino", "seguimiento"];

/**
 * El menú de Métricas: una fila de tarjetas arriba, como el reparto por rol de Equipo; con poco ancho se desplaza de
 * lado. La vista elegida va debajo, a todo el ancho.
 */
export function MetricsMenu({ section, onSelect }: { section: MetricsSectionId; onSelect: (id: MetricsSectionId) => void }) {
  const t = useAppT();
  return (
    <nav aria-label={t("nav.clients2.metrics")} className="min-w-0" data-testid="metrics-menu">
      <div role="radiogroup" aria-label={t("nav.clients2.metrics")} className="-mx-1 flex gap-stack overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {ORDER.map((id) => (
          <OptionTile
            key={id}
            compact
            className="min-w-36 flex-1"
            option={{ value: id, label: t(SECTION_KEYS[id]), icon: SECTION_ICON[id] }}
            selected={id === section}
            onSelect={() => onSelect(id)}
          />
        ))}
      </div>
    </nav>
  );
}
