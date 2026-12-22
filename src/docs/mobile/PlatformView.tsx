import * as React from "react";

import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";

import { ImportCard } from "../components/EntryVisuals";
import type { DocEntry } from "../registry";
import { mobileInfo, type MobileInfo } from "./mobilePlatform";
import { baseDiffTexts } from "./diffRows";
import { PIECE_DIFFS, PIECE_REFERENCES } from "./diffs";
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

/** `código` entre comillas invertidas, como código. */
function withCode(text: string): React.ReactNode {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="font-mono text-xs">{part}</code> : part));
}

const asCode = (text: string) => <code className="font-mono text-xs">{text}</code>;

function baseRows(info: MobileInfo, webImport: string, withChange: boolean): DiffRow[] {
  return baseDiffTexts(info, webImport, withChange).map((row) => ({
    label: row.label,
    web: row.code?.web ? asCode(row.web) : withCode(row.web),
    app: row.code?.app ? asCode(row.app) : withCode(row.app),
  }));
}

/**
 * «Diferencias con la web» (vista Móvil) o «con la app» (vista Web): las dos, lado a lado y fila por
 * fila. La columna de la vista en la que se está va primero.
 */
export function PlatformDiff({ id, webImport, rows = [] }: { id: string; webImport: string; rows?: readonly DiffRow[] }) {
  const { view } = usePlatformView();
  const info = mobileInfo(id);
  if (!info) return null;
  // Lo propio de la pieza (`diffs/`) va delante; con filas propias, «En qué cambia» ya está contado en ellas.
  const own: DiffRow[] = rows.length ? [...rows] : (PIECE_DIFFS[id] ?? []).map((row) => ({ label: row.label, web: withCode(row.web), app: withCode(row.app) }));
  const all = [...own, ...baseRows(info, webImport, own.length === 0)];
  const columns = view === "movil" ? (["app", "web"] as const) : (["web", "app"] as const);
  const title = { web: "Web", app: "App (iOS y Android)" } as const;
  const references = PIECE_REFERENCES[id] ?? [];
  return (
    <div className="space-y-4">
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
                  {row[column]}
                </span>
              ))}
            </div>
          );
        })}
      </div>
      {references.length > 0 && (
        <div className="rounded-3xl border border-border/60 bg-card/40 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Cómo lo resuelven otros</p>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {references.map((ref) => (
              <li key={ref.system + ref.url} className="text-sm text-text-secondary">
                <a href={ref.url} target="_blank" rel="noreferrer" className="font-semibold text-text-primary underline-offset-4 hover:underline">
                  {ref.system}
                </a>{" "}
                {withCode(ref.how)}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-text-muted">
            La investigación completa: <code className="font-mono">docs/movil/piezas/{id}.md</code>
          </p>
        </div>
      )}
    </div>
  );
}

