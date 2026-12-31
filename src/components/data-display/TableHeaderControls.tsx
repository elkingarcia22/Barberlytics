import type { ReactNode } from "react";
import { useT } from "@/i18n";
import { ArrowDown } from "@/icons/glyphs/ArrowDown";
import { ArrowUp } from "@/icons/glyphs/ArrowUp";
import { ArrowUpDown } from "@/icons/glyphs/ArrowUpDown";
import { CheckIcon } from "@/icons/glyphs/CheckIcon";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { MinusIcon } from "@/icons/glyphs/MinusIcon";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Header controls shared by every selectable table in the app.
 *
 * They live here rather than beside one table because "the surveys list looks
 * and behaves like the participation list" has to survive future edits: one
 * copy means a change to the sort affordance or the filter menu lands in both
 * places instead of drifting apart.
 */

/**
 * A checkbox-shaped status readout rather than an actual checkbox: the real
 * `Checkbox` is a button under the hood, and nesting it inside the dropdown's
 * trigger button would be invalid HTML. This only ever reflects state — every
 * action lives in the menu.
 */
export function HeaderSelectionMark({ state }: { state: boolean | "indeterminate" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-xs border transition-colors",
        state === false ? "border-input" : "border-primary bg-primary text-primary-foreground"
      )}
    >
      {state === "indeterminate" && <MinusIcon className="size-3.5" strokeWidth={2.5} />}
      {state === true && <CheckIcon className="size-3.5" />}
    </span>
  );
}

/**
 * La casilla del encabezado cuando la tabla no se lee por páginas.
 *
 * Sin páginas no hay "esta página" que marcar, y un desplegable con una sola
 * opción dentro es un clic de más para hacer lo que la casilla ya dice: en
 * scroll infinito vuelve a ser una casilla —marca todo lo que hay, se vuelve a
 * pulsar y lo desmarca— y el menú aparece solo cuando hay páginas de verdad.
 */
export function HeaderSelectAllCheckbox({
  state,
  disabled,
  onSelectAll,
  onDeselectAll,
  align = "center",
  label: labelProp,
}: {
  state: boolean | "indeterminate";
  disabled?: boolean;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  /** Igual que en el menú: tiene que caer sobre el eje de las filas. */
  align?: "center" | "start";
  label?: string;
}) {
  const t = useT();
  const label = labelProp ?? t("table.selectAllRows");
  return (
    <div
      className={cn(
        "flex h-8 w-full items-center",
        align === "start" ? "justify-start" : "justify-center"
      )}
    >
      <Checkbox
        checked={state}
        disabled={disabled}
        aria-label={label}
        /* "Algunas" cuenta como "no todas": el clic marca el resto, igual que
           en cualquier lista con selección parcial. */
        onCheckedChange={() => (state === true ? onDeselectAll() : onSelectAll())}
      />
    </div>
  );
}

/** The bulk-selection menu that lives in a table's first header cell. */
export function SelectionHeaderMenu({
  state,
  paged,
  pageCount,
  matchCount,
  showSelectPage,
  showSelectAll,
  showDeselectPage,
  showDeselectAll,
  onSelectPage,
  onSelectAll,
  onDeselectPage,
  onDeselectAll,
  formatCount,
  align = "center",
}: {
  state: boolean | "indeterminate";
  /**
   * Si la tabla se lee por páginas. Solo entonces hay un menú: en scroll
   * infinito "esta página" no nombra nada que el lector pueda ver, así que la
   * casilla se queda sola y marca todo lo que hay.
   */
  paged: boolean;
  /** Rows on the current page, for the menu's own label. */
  pageCount: number;
  /** Rows matching the current search and filters, across every page. */
  matchCount: number;
  showSelectPage: boolean;
  showSelectAll: boolean;
  showDeselectPage: boolean;
  showDeselectAll: boolean;
  onSelectPage: () => void;
  onSelectAll: () => void;
  onDeselectPage: () => void;
  onDeselectAll: () => void;
  formatCount: (n: number) => string;
  /**
   * Where the mark sits in its cell. It has to match how the rows below place
   * their own checkbox, or the column reads as two columns — so a table whose
   * rows left-align passes "start".
   *
   * The chevron stays absolutely positioned in both cases on purpose: as a
   * flex sibling it would push the mark off the rows' axis by half its width.
   */
  align?: "center" | "start";
}) {
  const t = useT();
  if (!paged) {
    return (
      <HeaderSelectAllCheckbox
        state={state}
        disabled={!showSelectAll && !showDeselectAll}
        onSelectAll={onSelectAll}
        onDeselectAll={onDeselectAll}
        align={align}
        label={t("table.selectAllCount", { n: formatCount(matchCount) })}
      />
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("table.selectionOptions")}
          className={cn(
            "tap-target group relative flex h-8 w-full items-center",
            align === "start" ? "justify-start" : "justify-center"
          )}
        >
          <HeaderSelectionMark state={state} />
          <ChevronDown
            className={cn(
              "absolute h-3 w-3 text-muted-foreground transition-colors group-hover:text-text-primary",
              align === "start" ? "left-4 ml-1" : "left-1/2 ml-3"
            )}
            strokeWidth={2.5}
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-72">
        {showSelectPage && (
          <DropdownMenuItem onClick={onSelectPage}>
            {t("table.selectPageCount", { n: formatCount(pageCount) })}
          </DropdownMenuItem>
        )}
        {showSelectAll && (
          <DropdownMenuItem onClick={onSelectAll}>
            {t("table.selectAllCount", { n: formatCount(matchCount) })}
          </DropdownMenuItem>
        )}
        {(showSelectPage || showSelectAll) && (showDeselectPage || showDeselectAll) && (
          <DropdownMenuSeparator />
        )}
        {showDeselectPage && (
          <DropdownMenuItem onClick={onDeselectPage}>{t("table.deselectPage")}</DropdownMenuItem>
        )}
        {showDeselectAll && (
          <DropdownMenuItem onClick={onDeselectAll}>{t("table.deselectAll")}</DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Cómo se ve el título que ordena: en versalitas (las tablas de clientes) o con el estilo del resto de encabezados. */
export type HeaderLabelStyle = "caps" | "inherit";

const SORT_BUTTON = {
  caps: "tap-target inline-flex min-w-0 items-center gap-1.5 text-caption font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-text-primary",
  inherit: "tap-target inline-flex min-w-0 items-center gap-1.5 transition-colors hover:text-text-primary",
} as const;

/** La flecha del orden: hacia arriba o abajo cuando la columna manda y se sabe la dirección; si no, la doble. */
function SortArrow({ active, direction }: { active: boolean; direction?: "asc" | "desc" }) {
  const Icon = active && direction === "asc" ? ArrowUp : active && direction === "desc" ? ArrowDown : ArrowUpDown;
  return <Icon aria-hidden className={cn("h-3 w-3 shrink-0", active ? "text-primary" : "opacity-30")} strokeWidth={2} />;
}

/** A column that can be both sorted and filtered down to a set of values. */
export function FilterSortHeader({
  label,
  filterLabel,
  options,
  selected,
  onToggleFilter,
  onClearFilter,
  sortActive,
  onSort,
  align = "left",
  // Some filters (Área, País…) start with every option showing, and an empty
  // `selected` set is that "nothing excluded yet" state rather than "nothing
  // chosen yet" — the checkbox list and the active-filter count both read
  // backwards from the other filters in this table when this is on.
  defaultAllSelected = false,
  optionLabel,
  single = false,
  sortDirection,
  labelStyle = "caps",
}: {
  label: string;
  /**
   * Cómo se nombra el embudo cuando la columna se filtra por algo que no es
   * su propio título — "Barbero" listando sucursales—, para que el lector de
   * pantalla no anuncie "Filtrar por Barbero" sobre una lista de sucursales.
   */
  filterLabel?: string;
  options: readonly string[];
  selected: ReadonlySet<string>;
  onToggleFilter: (value: string) => void;
  onClearFilter: () => void;
  /** Sin `onSort` la columna solo filtra: el título queda como texto, con el estilo de los demás encabezados. */
  sortActive?: boolean;
  onSort?: () => void;
  align?: "left" | "right";
  defaultAllSelected?: boolean;
  /** Cómo se nombra cada valor en el menú cuando `options` son claves (`late` → «Tarde»). */
  optionLabel?: (value: string) => ReactNode;
  /** Un solo valor a la vez: el menú marca el elegido con un visto en vez de casillas. */
  single?: boolean;
  /** Hacia dónde ordena cuando `sortActive`: la flecha lo dice. */
  sortDirection?: "asc" | "desc";
  labelStyle?: HeaderLabelStyle;
}) {
  const t = useT();
  const isChecked = (opt: string) =>
    defaultAllSelected ? selected.size === 0 || selected.has(opt) : selected.has(opt);
  const activeCount = defaultAllSelected
    ? selected.size > 0
      ? options.length - selected.size
      : 0
    : selected.size;
  const clearLabel = t(defaultAllSelected ? "table.showAllOptions" : "table.clearFilters");

  return (
    <div className={`flex min-w-0 items-center gap-1 ${align === "right" ? "justify-end" : ""}`}>
      {onSort ? (
        <button type="button" onClick={onSort} className={SORT_BUTTON[labelStyle]}>
          {/* Si la columna se estrecha, el título se corta con elipsis (y el tooltip global lo enseña entero). */}
          <span className="min-w-0 truncate">{label}</span>
          <SortArrow active={Boolean(sortActive)} direction={sortDirection} />
        </button>
      ) : (
        <span className="min-w-0 truncate">{label}</span>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={t("table.filterBy", { name: filterLabel ?? label })}
            className={cn(
              "tap-target flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors",
              activeCount > 0 ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            )}
          >
            <ListFilter className="h-3 w-3" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-[300px] min-w-56 overflow-y-auto">
          {activeCount > 0 && (
            <>
              <DropdownMenuItem onClick={onClearFilter} className="font-medium text-primary">
                {clearLabel} ({activeCount})
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          {options.map((opt) => (
            <DropdownMenuItem
              key={opt}
              role={single ? "menuitemradio" : undefined}
              aria-checked={single ? isChecked(opt) : undefined}
              onClick={(event) => {
                // Con casillas el menú sigue abierto para marcar varias; con un solo valor se cierra al elegir.
                if (!single) event.preventDefault();
                onToggleFilter(opt);
              }}
            >
              <div className="flex items-center gap-2">
                {single ? (
                  <CheckIcon aria-hidden className={cn("size-4 text-primary", !isChecked(opt) && "invisible")} />
                ) : (
                  <Checkbox checked={isChecked(opt)} />
                )}
                <span className="truncate">{optionLabel ? optionLabel(opt) : opt}</span>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/**
 * A numeric or date column that can only be sorted — filtering by an exact
 * count or percentage isn't a real filter, so no dropdown is offered for it.
 */
export function SortOnlyHeader({
  label,
  sortActive,
  onSort,
  align = "left",
  sortDirection,
  labelStyle = "caps",
}: {
  /**
   * Rich rather than plain text so a column can carry both a full name and an
   * abbreviation and let the breakpoint pick — see "Participantes".
   */
  label: ReactNode;
  sortActive: boolean;
  onSort: () => void;
  align?: "left" | "right";
  sortDirection?: "asc" | "desc";
  labelStyle?: HeaderLabelStyle;
}) {
  return (
    <div className={`flex min-w-0 items-center ${align === "right" ? "justify-end" : ""}`}>
      <button type="button" onClick={onSort} className={SORT_BUTTON[labelStyle]}>
        <span className="min-w-0 truncate">{label}</span>
        <SortArrow active={sortActive} direction={sortDirection} />
      </button>
    </div>
  );
}
