import type { GlyphIcon } from "@/icons/glyphs";
import { Banknote } from "@/icons/glyphs/Banknote";
import { CircleDot } from "@/icons/glyphs/CircleDot";
import { Clock } from "@/icons/glyphs/Clock";
import { Columns3 } from "@/icons/glyphs/Columns3";
import { Crown } from "@/icons/glyphs/Crown";
import { Droplet } from "@/icons/glyphs/Droplet";
import { Globe } from "@/icons/glyphs/Globe";
import { Palette } from "@/icons/glyphs/Palette";
import { Repeat } from "@/icons/glyphs/Repeat";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Rows3 } from "@/icons/glyphs/Rows3";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Star } from "@/icons/glyphs/Star";
import { StickyNote } from "@/icons/glyphs/StickyNote";
import { StepForward } from "@/icons/glyphs/StepForward";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DrawerShell } from "@/components/overlays";
import { SegmentedControl } from "@/components/selection";
import { scheduleColorClass, type ScheduleDensity, type ScheduleTone } from "@/components/scheduling";
import { DENSITY_OPTIONS } from "./calendarDensity";
import type { CalendarCardPref, CalendarCardPrefs } from "./calendarCardPrefs";
import { CALENDAR_COLOR_BY, STAGE_FILL, clientTypeTone, type CalendarColorBy } from "./calendarModel";
import { PULSE_FOCUSES, type PulseFocus } from "./pulseModel";
import type { ClientTypeFilterOption, ServiceFilterOption } from "./CalendarFilters";
import { SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms";

/**
 * Cómo se ve la agenda, separado de qué se ve (eso es `CalendarFilters`). Es
 * un panel de ajustes agrupados —filas con icono, nombre y control, en
 * bloques redondeados— con tres partes: de qué se tiñen las tarjetas (con su
 * leyenda), qué cuenta cada tarjeta y qué avisos lleva con icono, y la
 * densidad de la rejilla. Nada de esto apaga una cita.
 */

export interface CalendarViewOptionsProps {
  colorBy: CalendarColorBy;
  onColorByChange: (next: CalendarColorBy) => void;
  /** Los servicios del día, para la leyenda de «Servicio». */
  services: readonly ServiceFilterOption[];
  /** Los tipos de cliente, para la leyenda de «Cliente». */
  clientTypes: readonly ClientTypeFilterOption[];
  card: CalendarCardPrefs;
  onCardChange: (key: CalendarCardPref, value: boolean) => void;
  onCardReset: () => void;
  /** La densidad solo aplica a la rejilla del día; sin ella, la sección no sale. */
  density?: ScheduleDensity;
  onDensityChange?: (density: ScheduleDensity) => void;
  /** Si alguna columna tiene un ancho ajustado a mano. Sin él (fuera de la vista Día), la fila no sale. */
  hasColumnWidths?: boolean;
  onColumnWidthsReset?: () => void;
  /** En pantalla chica no lleva botón: la hoja se abre desde el «⋯» de la cabecera. */
  sheet?: { open: boolean; onOpenChange: (open: boolean) => void };
}

const COLOR_BY_LABEL: Record<CalendarColorBy, AppMessageKey> = {
  neutral: "calendar.view.colorBy.neutral",
  service: "calendar.view.colorBy.service",
  status: "calendar.view.colorBy.status",
  client: "calendar.view.colorBy.client",
};

const DENSITY_LABEL: Record<ScheduleDensity, AppMessageKey> = {
  compact: "calendar.density.compact",
  normal: "calendar.density.normal",
  wide: "calendar.density.wide",
};

const STAGE_LABEL: Record<PulseFocus, AppMessageKey> = {
  late: "calendar.live.late",
  toCollect: "calendar.live.toCollect",
  waiting: "calendar.live.waiting",
  seated: "calendar.live.seated",
  upcoming: "calendar.live.upcoming",
  paid: "calendar.live.paid",
};

interface PrefRow {
  key: CalendarCardPref;
  icon: GlyphIcon;
  label: AppMessageKey;
}

/** Lo que dice la tarjeta, en el orden en que se lee: quién, qué, cuánto, cuándo, en qué va y qué sigue. */
const CONTENT_ROWS: readonly PrefRow[] = [
  { key: "clientType", icon: Crown, label: "calendar.view.card.clientType" },
  { key: "service", icon: Scissors, label: "calendar.view.card.service" },
  { key: "price", icon: Banknote, label: "calendar.view.card.price" },
  { key: "time", icon: Clock, label: "calendar.view.card.time" },
  { key: "status", icon: CircleDot, label: "calendar.view.card.status" },
  { key: "nextStep", icon: StepForward, label: "calendar.view.card.nextStep" },
];

/** Los avisos con icono, de lo que más cambia el servicio a lo que solo informa. */
const SIGNAL_ROWS: readonly PrefRow[] = [
  { key: "notes", icon: StickyNote, label: "calendar.view.signal.notes" },
  { key: "requested", icon: Star, label: "calendar.view.signal.requested" },
  { key: "firstVisit", icon: Sparkles, label: "calendar.view.signal.firstVisit" },
  { key: "origin", icon: Globe, label: "calendar.view.signal.origin" },
  { key: "repeat", icon: Repeat, label: "calendar.view.signal.repeat" },
];

export function CalendarViewOptions({ colorBy, onColorByChange, services, clientTypes, card, onCardChange, onCardReset, density, onDensityChange, hasColumnWidths, onColumnWidthsReset, sheet }: CalendarViewOptionsProps) {
  const t = useAppT();
  const content = (
      <>
        <SettingsBlock variant="card" title={t("calendar.view.group.color")}>
          {/* Segmentado y no un desplegable: la lista de un Select se abre fuera del panel, y elegir
              en ella cerraba el panel antes de aplicar el cambio. */}
          <SettingsRow icon={Palette} label={t("calendar.view.colorBy.label")} layout="stacked">
            <SegmentedControl
              size="sm"
              fullWidth
              ariaLabel={t("calendar.view.colorBy.label")}
              options={CALENDAR_COLOR_BY.map((option) => ({ value: option, label: t(COLOR_BY_LABEL[option]) }))}
              value={colorBy}
              onChange={(value) => onColorByChange(value as CalendarColorBy)}
            />
          </SettingsRow>
          {colorBy !== "neutral" && (
            <SettingsRow icon={Droplet} label={t("calendar.view.colorStyle.label")}>
              <SegmentedControl
                size="sm"
                className="w-auto"
                ariaLabel={t("calendar.view.colorStyle.label")}
                options={[
                  { value: "pastel", label: t("calendar.view.colorStyle.pastel") },
                  { value: "vivid", label: t("calendar.view.colorStyle.vivid") },
                ]}
                value={card.vivid ? "vivid" : "pastel"}
                onChange={(value) => onCardChange("vivid", value === "vivid")}
              />
            </SettingsRow>
          )}
          <ColorLegend colorBy={colorBy} services={services} clientTypes={clientTypes} />
        </SettingsBlock>

        <SettingsBlock variant="card" title={t("calendar.view.group.card")}>
          {CONTENT_ROWS.map((row) => (
            <SwitchSettingsRow key={row.key} row={row} checked={card[row.key]} onChange={onCardChange} />
          ))}
        </SettingsBlock>

        <SettingsBlock variant="card" title={t("calendar.view.group.signals")} footer={t("calendar.view.group.signalsHint")}>
          {SIGNAL_ROWS.map((row) => (
            <SwitchSettingsRow key={row.key} row={row} checked={card[row.key]} onChange={onCardChange} />
          ))}
        </SettingsBlock>

        {density && onDensityChange && (
          <SettingsBlock variant="card" title={t("calendar.view.group.grid")} footer={hasColumnWidths !== undefined ? t("calendar.view.columns.hint") : undefined}>
            <SettingsRow icon={Rows3} label={t("calendar.filters.density")} layout="stacked">
              <SegmentedControl
                size="sm"
                fullWidth
                ariaLabel={t("calendar.density.label")}
                options={DENSITY_OPTIONS.map((option) => ({ value: option, label: t(DENSITY_LABEL[option]) }))}
                value={density}
                onChange={(value) => onDensityChange(value as ScheduleDensity)}
              />
            </SettingsRow>
            {hasColumnWidths !== undefined && onColumnWidthsReset && (
              <SettingsRow icon={Columns3} label={t("calendar.view.columns.label")}>
                <Button variant="ghost" size="sm" className="h-7 shrink-0 px-2 text-text-secondary" disabled={!hasColumnWidths} onClick={onColumnWidthsReset} data-testid="calendar-columns-reset">
                  <RotateCcw />
                  {t("calendar.view.columns.reset")}
                </Button>
              </SettingsRow>
            )}
          </SettingsBlock>
        )}

        <Button variant="ghost" size="sm" className="w-full text-text-secondary" onClick={onCardReset} data-testid="calendar-view-reset">
          <RotateCcw />
          {t("calendar.view.reset")}
        </Button>
      </>
  );
  if (sheet) {
    return (
      <DrawerShell open={sheet.open} onOpenChange={sheet.onOpenChange} side="bottom" title={t("calendar.view.title")}>
        <div className="space-y-4" data-testid="calendar-view-panel">{content}</div>
      </DrawerShell>
    );
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label={t("calendar.view.title")} title={t("calendar.view.title")} data-testid="calendar-view-options">
          <SlidersHorizontal />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[min(80vh,44rem)] w-80 space-y-4 overflow-y-auto overscroll-contain bg-surface-subtle p-3"
        data-testid="calendar-view-panel"
      >
        {content}
      </PopoverContent>
    </Popover>
  );
}

function SwitchSettingsRow({ row, checked, onChange }: { row: PrefRow; checked: boolean; onChange: (key: CalendarCardPref, value: boolean) => void }) {
  const t = useAppT();
  return <SettingsSwitch icon={row.icon} label={t(row.label)} checked={checked} onCheckedChange={(next) => onChange(row.key, next)} testId={`calendar-card-${row.key}`} />;
}

/** La leyenda del color elegido: cada muestra es el mismo pastel que pinta las tarjetas. */
function ColorLegend({ colorBy, services, clientTypes }: { colorBy: CalendarColorBy; services: readonly ServiceFilterOption[]; clientTypes: readonly ClientTypeFilterOption[] }) {
  const t = useAppT();
  if (colorBy === "neutral") {
    return <p className="px-3 py-2.5 text-xs leading-snug text-text-muted">{t("calendar.view.colorBy.neutralHint")}</p>;
  }
  const items =
    colorBy === "service"
      ? services.map((service) => ({ id: service.id, label: service.name, swatch: scheduleColorClass(service.color) }))
      : colorBy === "client"
        ? clientTypes.map((type) => ({ id: type.id, label: type.label, swatch: toneClass(clientTypeTone(type.id)) }))
        : PULSE_FOCUSES.map((stage) => ({ id: stage, label: t(STAGE_LABEL[stage]), swatch: toneClass(STAGE_FILL[stage]) }));
  return (
    <ul className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto overscroll-contain px-3 py-2.5" data-testid={`calendar-view-legend-${colorBy}`}>
      {items.map((item) => (
        <li key={item.id} className={cn("schedule-pastel rounded-md border border-transparent px-2 py-0.5 text-xs text-text-primary", item.swatch)}>
          {item.label}
        </li>
      ))}
    </ul>
  );
}

const toneClass = (tone: ScheduleTone): string => `schedule-tone-${tone}`;
