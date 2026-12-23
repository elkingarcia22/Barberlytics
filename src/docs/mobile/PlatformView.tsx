import * as React from "react";

import { SegmentedControl } from "@/components/selection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

import { ImportCard } from "../components/EntryVisuals";
import type { DocEntry } from "../registry";
import { diffGroups } from "./diffGroups";
import type { DiffText } from "./diffRows";
import { mobileInfo } from "./mobilePlatform";
import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { setDocsPlatform, useDocsPlatform } from "./platformPreference";
import { PlatformViewContext, usePlatformView, type PlatformView } from "./platformViewState";

/**
 * Web y móvil en la misma ficha, con el mismo diseño: el selector va debajo del encabezado y, con
 * «Móvil», cada sección muestra la pieza como es en la app (sus medidas, sus variantes, sus estados) y
 * cuenta lo que cambia. Nada de teléfonos dibujados. La elección se recuerda de una ficha a otra.
 */
export function PlatformViewProvider({ children }: { children: React.ReactNode }) {
  const view = useDocsPlatform();
  const value = React.useMemo(() => ({ view, setView: setDocsPlatform }), [view]);
  return <PlatformViewContext.Provider value={value}>{children}</PlatformViewContext.Provider>;
}

const optionsFor = (browserOnly: boolean) => [
  { value: "web", label: "Web" },
  { value: "movil", label: browserOnly ? "Responsive" : "Móvil" },
];

const VIEW_HINT: Readonly<Record<PlatformView, string>> = {
  web: "En el navegador, de 1024 px en adelante.",
  movil: "En la app de iOS y Android, y en la web por debajo de 1024 px.",
};

const RESPONSIVE_HINT = "En el navegador, por debajo de 1024 px. En la app no existe.";

/** La barra debajo del encabezado de la ficha: dónde se está mirando la pieza. Con `browserOnly`, la otra vista es «Responsive». */
export function PlatformViewBar({ browserOnly = false }: { browserOnly?: boolean }) {
  const { view, setView } = usePlatformView();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap">
      <div className={cn("shrink-0", browserOnly ? "w-52" : "w-44")}>
        <SegmentedControl
          size="sm"
          variant="solid"
          fullWidth
          ariaLabel="Ver la ficha en"
          options={optionsFor(browserOnly)}
          value={view}
          onChange={(next) => setView(next === "movil" ? "movil" : "web")}
        />
      </div>
      <p className="min-w-0 text-sm text-text-muted">{browserOnly && view === "movil" ? RESPONSIVE_HINT : VIEW_HINT[view]}</p>
    </div>
  );
}

/** «Importar»: la misma tarjeta de la web; con «Móvil», el import y el archivo de la app, o los de la pieza que hace su papel. */
export function PlatformImport({ entry }: { entry: DocEntry }) {
  const { view } = usePlatformView();
  const native = NATIVE_IMPLEMENTATIONS[entry.id] ?? NATIVE_IMPLEMENTATIONS[mobileInfo(entry.id)?.absorbedBy ?? ""];
  if (view === "movil" && native) return <ImportCard entry={{ ...entry, importPath: native.importPath, sourcePath: native.sourcePath }} />;
  return <ImportCard entry={entry} />;
}

/** `código` entre comillas invertidas, como código. */
function withCode(text: string): React.ReactNode {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="break-words font-mono text-xs">{part}</code> : part));
}

const SIDE_TITLE = { web: "Web", app: "App (iOS y Android)" } as const;

/** Las filas de un grupo: el aspecto y las dos versiones. En pantalla chica el aspecto va encima. */
function DiffTable({ rows, columns }: { rows: readonly DiffText[]; columns: readonly ("web" | "app")[] }) {
  const grid = "grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)]";
  return (
    <div role="table" aria-label="Diferencias entre la web y la app">
      <div role="row" className={cn(grid, "pb-2 text-xs font-semibold")}>
        <span role="columnheader" className="hidden md:block"><span className="sr-only">Aspecto</span></span>
        {columns.map((column, index) => (
          <span key={column} role="columnheader" className={index === 0 ? "text-primary" : "text-text-muted"}>{SIDE_TITLE[column]}</span>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row.label} role="row" className={cn(grid, "border-t border-border/40 py-2.5")}>
          <span role="rowheader" className="col-span-2 text-xs font-semibold text-text-muted md:col-span-1 md:pt-0.5">{row.label}</span>
          {columns.map((column, index) => (
            <span key={column} role="cell" className={cn("min-w-0 text-sm", index === 0 ? "text-text-primary" : "text-text-secondary")}>
              {row.code?.[column] ? withCode(`\`${row[column]}\``) : withCode(row[column])}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * El detalle escrito de «Diferencias», plegado por grupos: el comparador de arriba ya enseña lo que cambia,
 * y aquí se abre solo lo que se necesita. La columna de la vista en la que se está va primero. La
 * investigación de cada pieza no va en la ficha: es la guía para construirla (`docs/movil/piezas/`).
 */
export function PlatformDiff({ id, webImport }: { id: string; webImport: string }) {
  const { view } = usePlatformView();
  const groups = diffGroups(id, webImport);
  if (!groups.length) return null;
  const columns = view === "movil" ? (["app", "web"] as const) : (["web", "app"] as const);
  return (
    <Accordion type="multiple" className="overflow-hidden rounded-3xl border border-border/60 bg-card/60">
      {groups.map((group) => (
        <AccordionItem key={group.id} value={group.id} className="px-4">
          <AccordionTrigger className="items-center py-3 font-sans">{group.title}</AccordionTrigger>
          <AccordionContent>
            <DiffTable rows={group.rows} columns={columns} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
