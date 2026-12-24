import { Ban } from "@/icons/glyphs/Ban";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { CalendarRange } from "@/icons/glyphs/CalendarRange";
import { Columns3 } from "@/icons/glyphs/Columns3";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { List } from "@/icons/glyphs/List";
import { Search } from "@/icons/glyphs/Search";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import type { GlyphIcon } from "@/icons/glyphs";
import type { RailActionSpec } from "@/components/action-rail";
import type { AppMessageKey } from "@/app/i18n/types";
import type { CalendarView } from "../types";

/**
 * Lo que en escritorio son botones de la barra y en el teléfono va en el «⋯»: cómo se mira la agenda, los filtros,
 * el buscador, bloquear un rato y los ajustes de las tarjetas. El asistente del día también: en escritorio se abre
 * con su atajo de teclado, que en el teléfono no existe.
 */
export interface CompactActionsInput {
  t: (key: AppMessageKey, values?: Record<string, string | number>) => string;
  view: CalendarView;
  onView: (view: CalendarView) => void;
  search: () => void;
  /** Sin filtros en Semana y Mes: ahí no apagan nada. */
  filters?: { count: number; open: () => void };
  viewOptions?: () => void;
  block?: () => void;
  assistant: () => void;
}

const VIEWS: readonly { id: CalendarView; label: AppMessageKey; icon: GlyphIcon }[] = [
  { id: "day", label: "calendar.view.day", icon: Columns3 },
  { id: "agenda", label: "calendar.compact.list", icon: List },
  { id: "week", label: "calendar.view.week", icon: CalendarRange },
  { id: "month", label: "calendar.view.month", icon: CalendarDays },
];

export function compactActions({ t, view, onView, search, filters, viewOptions, block, assistant }: CompactActionsInput): readonly RailActionSpec[] {
  const spec = (id: string, label: string, Icon: GlyphIcon, group: RailActionSpec["group"], onSelect: () => void, rest: Partial<RailActionSpec> = {}): RailActionSpec => ({ id, label, icon: <Icon className="size-5" />, scope: ["screen"], group, onSelect, ...rest });
  return [
    ...VIEWS.map((item) => spec(`view-${item.id}`, t(item.label), item.icon, "view", () => onView(item.id), { active: view === item.id })),
    ...(filters ? [spec("filters", t("calendar.filters.button"), ListFilter, "view", filters.open, filters.count > 0 ? { value: t("calendar.compact.filtersOn", { count: filters.count }) } : {})] : []),
    spec("search", t("calendar.search.label"), Search, "view", search),
    spec("assistant", t("calendar.assistant.title"), Sparkles, "do", assistant),
    ...(block ? [spec("block", t("calendar.block.createFull"), Ban, "do", block)] : []),
    ...(viewOptions ? [spec("view-options", t("calendar.view.title"), SlidersHorizontal, "settings", viewOptions)] : []),
  ];
}
