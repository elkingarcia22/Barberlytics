import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { ALIASES, densityStyle, densityValues, type AliasId } from "./spaceData";

/**
 * Los cinco alias por capas: una pantalla de agenda se separa en su contenido y una lámina por
 * alias, donde solo se pinta el aire que ese alias pone. Pasar por un alias levanta su lámina.
 */

type Plate = "content" | AliasId;

const LAYER_GAP = 52;
const APART = "translateY(110px) scale(0.78) rotateX(54deg) rotateZ(-14deg)";
const ASSEMBLE_MS = 1100;
const PAINT = "hsl(var(--primary) / 0.5)";
/** El padding se pinta con una sombra interior del mismo grosor: el centro queda transparente. */
const PAD_PAGE = `inset var(--space-page) 0 0 0 ${PAINT}, inset calc(var(--space-page) * -1) 0 0 0 ${PAINT}`;
const PAD_CARD = `inset 0 0 0 var(--space-card) ${PAINT}`;

const ROWS = [
  { who: "Andrés Gómez", what: "Corte clásico · Mateo Ruiz", hour: "10:30" },
  { who: "Carlos Rojas", what: "Barba · Daniela Osorio", hour: "11:15" },
];

/**
 * El hueco entre dos hermanos: una sombra sin desenfoque, desplazada justo lo que mide el hueco.
 * Una sombra exterior nunca se dibuja dentro de su caja, así que solo queda pintado el hueco.
 */
function gapStyle(active: boolean, token: string, axis: "x" | "y"): React.CSSProperties | undefined {
  if (!active) return undefined;
  const offset = `calc(var(${token}) * -1)`;
  return { boxShadow: axis === "y" ? `0 ${offset} 0 0 ${PAINT}` : `${offset} 0 0 0 ${PAINT}` };
}

/** La misma pantalla en cada lámina: en la de contenido se ve entera; en las demás, solo el aire de su alias. */
function Screen({ plate, apart }: { plate: Plate; apart: boolean }) {
  const content = plate === "content";
  const text = content ? "" : "invisible";
  const line = content ? "border-border/60" : "border-transparent";
  const gap = (alias: AliasId, token: string, axis: "x" | "y") => gapStyle(plate === alias, token, axis);

  return (
    <div
      className={cn("w-full max-w-md overflow-hidden rounded-3xl border", content ? "border-border/60 bg-background" : apart ? "border-dashed border-foreground/25" : "border-transparent")}
      style={{ paddingInline: "var(--space-page)", boxShadow: plate === "page" ? PAD_PAGE : undefined }}
    >
      <div className="flex flex-col py-5" style={{ gap: "var(--space-section)" }}>
        <div>
          <p className={cn("text-lg font-semibold text-text-primary", text)}>Agenda de hoy</p>
          <p className={cn("text-xs text-text-muted", text)}>Martes · 3 barberos</p>
        </div>
        <div className={cn("rounded-2xl border p-card", line, content && "bg-card")} style={{ ...gap("section", "--space-section", "y"), ...(plate === "card" ? { boxShadow: PAD_CARD } : null) }}>
          <div className="space-y-stack">
            {ROWS.map((row, index) => (
              <div key={row.who} className="flex items-center justify-between gap-3" style={index > 0 ? gap("stack", "--space-stack", "y") : undefined}>
                <span className={cn("min-w-0", text)}>
                  <span className="block truncate text-sm font-medium text-text-primary">{row.who}</span>
                  <span className="block truncate text-xs text-text-muted">{row.what}</span>
                </span>
                <span className={cn("text-sm tabular-nums text-text-secondary", text)}>{row.hour}</span>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-inline" style={gap("stack", "--space-stack", "y")}>
              <span className="flex">
                <Button size="sm" tabIndex={-1} className={text}>
                  <ThemaIcon name="check" />
                  Cobrar
                </Button>
              </span>
              <span className="flex" style={gap("inline", "--space-inline", "x")}>
                <Button size="sm" variant="outline" tabIndex={-1} className={text}>
                  Reagendar
                </Button>
              </span>
              <span className="flex" style={gap("inline", "--space-inline", "x")}>
                <Badge variant="positive" className={text}>
                  SMS enviado
                </Badge>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const PLATES: Plate[] = ["content", ...ALIASES.map((item) => item.id)];

export function SpaceLayers() {
  const reduced = useReducedMotion();
  const { density } = useTheme();
  const values = densityValues(density);
  const [apart, setApart] = React.useState(!reduced);
  const [lifted, setLifted] = React.useState<AliasId | null>(null);
  const item = ALIASES.find((entry) => entry.id === lifted);

  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setApart(false), ASSEMBLE_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <div className="relative h-[440px] overflow-hidden rounded-3xl border border-border/60 bg-surface [perspective:2000px]" style={densityStyle(density)}>
        <div className="absolute inset-0 transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: apart ? APART : "none" }}>
          {PLATES.map((plate, index) => {
            const isLifted = plate === lifted;
            const z = apart ? index * LAYER_GAP + (isLifted ? 40 : 0) : 0;
            const shown = plate === "content" || apart;
            return (
              <div
                key={plate}
                className={cn(
                  "pointer-events-none absolute inset-0 flex items-center justify-center p-5 transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none",
                  !shown && "opacity-0",
                  shown && lifted && !isLifted && plate !== "content" && "opacity-25"
                )}
                style={{ transform: `translateZ(${z}px)`, transitionDelay: apart ? `${index * 80}ms` : `${(PLATES.length - index) * 60}ms` }}
              >
                <Screen plate={plate} apart={apart} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <ol className="flex flex-col gap-1" onPointerLeave={() => setLifted(null)}>
          {ALIASES.map((entry, index) => (
            <li key={entry.id}>
              <button
                type="button"
                onPointerEnter={() => setLifted(entry.id)}
                onFocus={() => setLifted(entry.id)}
                onBlur={() => setLifted(null)}
                onClick={() => setApart(true)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  lifted === entry.id ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-text-primary">{entry.name}</span>
                  <code className="block font-mono text-[11px] text-primary">{entry.cls}</code>
                </span>
                <span className="font-mono text-xs tabular-nums text-text-muted">{values[entry.token]}</span>
              </button>
            </li>
          ))}
        </ol>
        <p key={item?.id ?? "none"} className="dos-rise min-h-[2.5rem] text-sm text-text-secondary">
          {item ? item.use : "Lo pintado en cada lámina es el aire que pone ese alias."}
        </p>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setApart((value) => !value)}>
          <ThemaIcon name="layers" size="sm" />
          {apart ? "Armar la pantalla" : "Ver las capas"}
        </Button>
      </div>
    </div>
  );
}
