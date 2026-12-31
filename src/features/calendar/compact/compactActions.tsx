import { Ban } from "@/icons/glyphs/Ban";
import { Filter } from "@/icons/glyphs/Filter";
import { Search } from "@/icons/glyphs/Search";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import type { GlyphIcon } from "@/icons/glyphs";
import type { RailActionSpec } from "@/components/action-rail";
import type { AppMessageKey } from "@/app/i18n/types";

/**
 * Lo que en escritorio son botones de la barra y en el teléfono va junto a la fecha, en su botón o en la hoja de «Más acciones»: los
 * filtros, los ajustes de la vista (con la vista al comienzo), el buscador y bloquear un rato. El asistente del día también: en escritorio se abre
 * con su atajo de teclado, que en el teléfono no existe.
 */
/** Las dos que tienen su botón junto a la fecha; las demás van en «Más acciones». */
export const FILTERS_ACTION = "filters";
export const VIEW_OPTIONS_ACTION = "view-options";

export interface CompactActionsInput {
  t: (key: AppMessageKey, values?: Record<string, string | number>) => string;
  search: () => void;
  /** Sin filtros en Semana y Mes: ahí no apagan nada. */
  filters?: { count: number; open: () => void };
  /** La vista (día, agenda, semana, mes) y, en la del día, qué cuenta cada tarjeta. */
  viewOptions: () => void;
  block?: () => void;
  assistant: () => void;
}

export function compactActions({ t, search, filters, viewOptions, block, assistant }: CompactActionsInput): readonly RailActionSpec[] {
  const spec = (id: string, label: string, Icon: GlyphIcon, group: RailActionSpec["group"], onSelect: () => void, rest: Partial<RailActionSpec> = {}): RailActionSpec => ({ id, label, icon: <Icon className="size-5" />, scope: ["screen"], group, onSelect, ...rest });
  return [
    ...(filters ? [spec(FILTERS_ACTION, t("calendar.filters.button"), Filter, "view", filters.open, filters.count > 0 ? { value: t("calendar.compact.filtersOn", { count: filters.count }) } : {})] : []),
    spec("search", t("calendar.search.label"), Search, "view", search),
    spec("assistant", t("calendar.assistant.title"), Sparkles, "do", assistant),
    ...(block ? [spec("block", t("calendar.block.createFull"), Ban, "do", block)] : []),
    spec(VIEW_OPTIONS_ACTION, t("calendar.view.title"), SlidersHorizontal, "settings", viewOptions),
  ];
}
