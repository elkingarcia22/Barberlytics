import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Dónde se trabaja, como un semáforo: tres carriles de izquierda (libre) a derecha (ingeniería),
 * cada uno con sus carpetas. Tocar una carpeta abre debajo qué hay dentro.
 */

interface Folder {
  path: string;
  detail: string;
}

interface Lane {
  id: string;
  label: string;
  rule: string;
  bar: string;
  dot: string;
  folders: Folder[];
}

const LANES: readonly Lane[] = [
  {
    id: "libre",
    label: "Libre",
    rule: "Se crea y se edita sin pedir permiso.",
    bar: "bg-status-positive",
    dot: "bg-status-positive",
    folders: [
      { path: "src/features/", detail: "Un dominio por carpeta: clientes, calendario, nómina… Aquí vive tu pantalla." },
      { path: "src/features/<módulo>/*Page.tsx", detail: "La página, sus consultas, sus tipos y sus pruebas." },
    ],
  },
  {
    id: "cuidado",
    label: "Con cuidado",
    rule: "Se toca solo para sumar una pantalla.",
    bar: "bg-status-warning",
    dot: "bg-status-warning",
    folders: [
      { path: "src/app/navigation.ts", detail: "El menú lateral: una entrada por pantalla nueva." },
      { path: "src/app/router.tsx", detail: "Las rutas: una línea por pantalla, dentro de AppLayout." },
      { path: "src/app/lazyPages.ts", detail: "Las páginas en diferido, para que el primer render solo traiga el marco." },
    ],
  },
  {
    id: "ingenieria",
    label: "Ingeniería",
    rule: "La base de todo: la validación avisa si se tocó.",
    bar: "bg-status-negative",
    dot: "bg-status-negative",
    folders: [
      { path: "src/styles/", detail: "Tokens, el mapa semántico y la atmósfera. Cambiar uno repinta todo el producto." },
      { path: "src/themes/", detail: "Los presets de tema, «Personalizado» y el ThemeProvider." },
      { path: "src/components/app-shell/", detail: "El marco: AdminShell, cabecera, menú y el ancho del contenido." },
      { path: "scripts/", detail: "La validación, el catálogo y el mapa del código." },
    ],
  },
];

export function ZoneLanes() {
  const [open, setOpen] = React.useState<string>(LANES[0].folders[0].path);
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {LANES.map((lane, laneIndex) => (
        <section key={lane.id} aria-label={lane.label} className="dos-rise flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface" style={{ "--i": laneIndex } as React.CSSProperties}>
          <span className={cn("h-1.5", lane.bar)} />
          <div className="space-y-1 p-5 pb-3">
            <p className="flex items-center gap-2 font-heading text-xl font-bold text-text-primary">
              <span className={cn("size-2.5 rounded-full", lane.dot)} />
              {lane.label}
            </p>
            <p className="text-sm text-text-secondary">{lane.rule}</p>
          </div>
          <ul className="flex flex-1 flex-col gap-1.5 p-3 pt-0">
            {lane.folders.map((folder) => {
              const isOpen = open === folder.path;
              return (
                <li key={folder.path}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(folder.path)}
                    className={cn(
                      "w-full rounded-2xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isOpen ? "border-primary/60 bg-primary/10" : "border-transparent hover:bg-muted"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <ThemaIcon name={folder.path.endsWith("/") ? "folderAdd" : "file"} size="xs" tone={isOpen ? "primary" : "muted"} />
                      <code className="min-w-0 break-all font-mono text-xs text-text-primary">{folder.path}</code>
                    </span>
                    {isOpen && <span className="dos-rise mt-1.5 block pl-5 text-[13px] leading-snug text-text-secondary">{folder.detail}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
