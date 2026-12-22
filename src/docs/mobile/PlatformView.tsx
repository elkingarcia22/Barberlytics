import * as React from "react";

import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";

import { ImportCard } from "../components/EntryVisuals";
import type { DocEntry } from "../registry";
import { CLASE_LABEL, mobileInfo, type MobileInfo } from "./mobilePlatform";
import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { setDocsPlatform, useDocsPlatform } from "./platformPreference";
import { MOBILE_LOOK_CLASS, PlatformViewContext, usePlatformView, type PlatformView } from "./platformViewState";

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

const VIEW_OPTIONS = [
  { value: "web", label: "Web" },
  { value: "movil", label: "Móvil" },
];

const VIEW_HINT: Readonly<Record<PlatformView, string>> = {
  web: "En el navegador, de 1024 px en adelante.",
  movil: "En la app de iOS y Android, y en la web por debajo de 1024 px.",
};

/** La barra debajo del encabezado de la ficha: dónde se está mirando la pieza. */
export function PlatformViewBar() {
  const { view, setView } = usePlatformView();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap">
      <div className="w-44 shrink-0">
        <SegmentedControl
          size="sm"
          variant="solid"
          fullWidth
          ariaLabel="Ver la ficha en"
          options={VIEW_OPTIONS}
          value={view}
          onChange={(next) => setView(next === "movil" ? "movil" : "web")}
        />
      </div>
      <p className="min-w-0 text-sm text-text-muted">{VIEW_HINT[view]}</p>
    </div>
  );
}

/** «Importar»: la misma tarjeta de la web; con «Móvil», el import y el archivo de la app. */
export function PlatformImport({ entry }: { entry: DocEntry }) {
  const { view } = usePlatformView();
  const native = NATIVE_IMPLEMENTATIONS[entry.id];
  if (view === "movil" && native) return <ImportCard entry={{ ...entry, importPath: native.importPath, sourcePath: native.sourcePath }} />;
  return <ImportCard entry={entry} />;
}

/**
 * Una fila de la comparación: lo mismo en la web y en la app. Puede ser texto o la pieza misma: la
 * columna de la app la pinta con las medidas de la app (`MOBILE_LOOK_CLASS`), así el mismo JSX se ve
 * como en cada una y salta a la vista lo que cambió.
 */
export interface DiffRow {
  label: string;
  web: React.ReactNode;
  app: React.ReactNode;
  /** Pieza viva en las dos columnas: más aire y centrada. */
  visual?: boolean;
}

/** Las filas que salen solas de la matriz y de lo construido; cada ficha puede sumar las suyas delante. */
/** `código` entre comillas invertidas, como código. */
function withCode(text: string): React.ReactNode {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="font-mono text-xs">{part}</code> : part));
}

function baseRows(info: MobileInfo, webImport: string, withNotes: boolean): DiffRow[] {
  const native = info.native;
  return [
    { label: "Cómo llega", web: "La pieza de la web", app: `${CLASE_LABEL[info.clase]}. ${info.enLaApp}` },
    {
      label: "Estado",
      web: "Lista",
      app: native ? (native.status === "stable" ? "Lista en la app" : "En la app, en beta") : info.clase === "web" ? "No va a la app" : `Llega con la ola ${info.ola}`,
    },
    ...(withNotes && native?.notes ? [{ label: "En qué cambia", web: "—", app: withCode(native.notes) }] : []),
    { label: "Por debajo de 1024 px", web: info.webCompacta, app: "—" },
    { label: "Import", web: <code className="font-mono text-xs">{webImport}</code>, app: native ? <code className="font-mono text-xs">{native.importPath}</code> : "—" },
  ];
}

/**
 * «Diferencias con la web» (vista Móvil) o «con la app» (vista Web): las dos, lado a lado y fila por
 * fila. La columna de la vista en la que se está va primero.
 */
export function PlatformDiff({ id, webImport, rows = [] }: { id: string; webImport: string; rows?: readonly DiffRow[] }) {
  const { view } = usePlatformView();
  const info = mobileInfo(id);
  if (!info) return null;
  // Con filas propias, «En qué cambia» ya está contado en ellas.
  const all = [...rows, ...baseRows(info, webImport, rows.length === 0)];
  const columns = view === "movil" ? (["app", "web"] as const) : (["web", "app"] as const);
  const title = { web: "Web", app: "App (iOS y Android)" } as const;
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-card/60">
      <div className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_minmax(0,1fr)] border-b border-border/60 bg-surface-subtle/60 text-xs font-semibold uppercase tracking-wide">
        <span className="px-4 py-3 text-text-muted" />
        {columns.map((column, index) => (
          <span key={column} className={index === 0 ? "px-4 py-3 text-primary" : "px-4 py-3 text-text-muted"}>
            {title[column]}
          </span>
        ))}
      </div>
      {all.map((row, i) => {
        const same = typeof row.web === "string" && row.web === row.app;
        return (
          <div key={row.label} className="dos-rise grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_minmax(0,1fr)] border-b border-border/40 last:border-b-0" style={{ "--i": i } as React.CSSProperties}>
            <span className="px-4 py-3 text-xs font-semibold text-text-muted">{row.label}</span>
            {columns.map((column, index) => (
              <span
                key={column}
                className={cn(
                  "min-w-0 px-4 py-3 text-sm",
                  index === 0 ? "text-text-primary" : "text-text-secondary",
                  row.visual && "flex flex-col items-start justify-center gap-2 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] py-5 [background-size:14px_14px]",
                  row.visual && column === "app" && MOBILE_LOOK_CLASS,
                )}
              >
                {same && index === 1 ? "Igual" : row[column]}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

