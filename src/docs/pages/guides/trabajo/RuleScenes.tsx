import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Terminal } from "./WorkBits";

/**
 * Una escena viva por regla de «Cómo usar el sistema». Cada una enseña la regla cumplida en una
 * pantalla de la barbería, con el nombre de la pieza o la clase al lado.
 */

function Tag({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] text-primary">{children}</code>;
}

/** 1 · Todo sale del sistema: una cita armada solo con piezas del catálogo. */
export function SceneSystem() {
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="rounded-2xl border border-border/60 bg-surface p-4 shadow-premium">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-text-primary">Andrés Gómez</p>
            <p className="text-xs text-text-muted">Corte clásico · 10:30 · con Mateo Ruiz</p>
          </div>
          <Badge variant="positive">Confirmada</Badge>
        </div>
        <p className="mt-3 font-heading text-xl font-bold text-text-primary">$30.000</p>
        <div className="mt-3 flex justify-end gap-2">
          <Button size="sm" variant="outline">Reagendar</Button>
          <Button size="sm">Cobrar</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Tag>Badge variant="positive"</Tag>
        <Tag>Button variant="outline"</Tag>
        <Tag>Button</Tag>
      </div>
    </div>
  );
}

const ICONS: readonly IconName[] = ["scissors", "appointment", "cashRegister", "notification", "barberChair", "search"];

/** 2 · Iconos del registro: se piden por concepto. */
export function SceneIcons() {
  const [picked, setPicked] = React.useState<IconName>("scissors");
  return (
    <div className="w-full max-w-sm space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {ICONS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setPicked(name)}
            aria-pressed={picked === name}
            className={cn(
              "flex flex-col items-center gap-2 rounded-2xl border py-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              picked === name ? "border-primary/70 bg-surface text-primary shadow-glow-brand" : "border-border/60 bg-card/70 text-text-secondary hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
            )}
          >
            <ThemaIcon name={name} className="size-5" />
            <span className="font-mono text-[10px]">{name}</span>
          </button>
        ))}
      </div>
      <code className="block rounded-xl bg-surface-subtle px-3 py-2 font-mono text-xs text-text-primary">{`<ThemaIcon name="${picked}" />`}</code>
    </div>
  );
}

const SWATCHES = [
  { cls: "bg-primary", label: "La acción" },
  { cls: "bg-surface", label: "Superficie" },
  { cls: "bg-muted", label: "Apagado" },
  { cls: "bg-status-positive", label: "Bien" },
  { cls: "bg-status-warning", label: "Atención" },
  { cls: "bg-status-negative", label: "Error" },
] as const;

/** 3 · Colores y letra del tema: solo clases del tema. Al cambiar de tema, se repintan. */
export function SceneColors() {
  return (
    <div className="w-full max-w-sm space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {SWATCHES.map((swatch, i) => (
          <div key={swatch.cls} className="dos-rise space-y-1.5" style={{ "--i": i } as React.CSSProperties}>
            <span className={cn("block h-12 rounded-xl border border-border/60", swatch.cls)} />
            <p className="font-mono text-[10px] text-text-primary">{swatch.cls}</p>
            <p className="text-[11px] text-text-muted">{swatch.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-text-secondary">
        Y la letra con <Tag>Heading</Tag> y <Tag>Text</Tag>: nunca un hex, <Tag>bg-blue-500</Tag> ni un tamaño fijado.
      </p>
    </div>
  );
}

/** 4 · Las piezas se ven como vienen: className acomoda, no pinta. */
export function ScenePieces() {
  const [full, setFull] = React.useState(true);
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="rounded-2xl border border-border/60 bg-surface p-4 shadow-premium">
        <p className="text-sm font-semibold text-text-primary">Cobrar a Carlos Rojas</p>
        <p className="text-xs text-text-muted">Corte clásico + barba · $45.000</p>
        <div className={cn("mt-4 flex", full ? "" : "justify-end")}>
          <Button className={full ? "w-full" : undefined}>Cobrar $45.000</Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={full ? "secondary" : "ghost"} onClick={() => setFull(true)}>
          className="w-full"
        </Button>
        <Button size="sm" variant={full ? "ghost" : "secondary"} onClick={() => setFull(false)}>
          sin className
        </Button>
      </div>
      <p className="text-xs text-text-muted">Ancho, márgenes y orden sí. Color, borde y esquinas no: ya los trae.</p>
    </div>
  );
}

/** 5 · Se cierra con la validación. */
export function SceneCheck() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="w-full max-w-md space-y-3">
      <Terminal
        key={run}
        command="npm run check"
        lines={[
          { text: "Revisando librerías, colores e iconos…" },
          { text: "Revisando archivos protegidos contra main…" },
          { text: "Comparando el catálogo con el registro…" },
          { text: "✔ Sin problemas. Ahora npm run verify.", tone: "ok" },
        ]}
      />
      <Button size="sm" variant="outline" onClick={() => setRun(run + 1)}>
        <ThemaIcon name="refresh" /> Correr otra vez
      </Button>
    </div>
  );
}

const AI_PIECES = ["PageHeader", "TableShell", "FilterBar", "StatusBadge", "DrawerShell"] as const;

/** 6 · La IA sigue las mismas reglas: del pedido a las piezas. */
export function SceneAi() {
  const [run, setRun] = React.useState(0);
  return (
    <div key={run} className="w-full max-w-md space-y-4">
      <div className="dos-rise rounded-2xl border border-border/60 bg-surface p-4 text-sm text-text-primary shadow-premium">
        <ThemaIcon name="chat" className="mb-2 size-4 text-primary" />
        «Una lista de los clientes que no vuelven hace dos meses, con filtro por barbero»
      </div>
      <div className="dos-rise flex items-center gap-2 text-xs text-text-muted" style={{ "--i": 2 } as React.CSSProperties}>
        <ThemaIcon name="sparkles" className="size-4 text-primary" /> Lee AGENTS.md y ai-tools/CATALOG.md, elige:
      </div>
      <div className="flex flex-wrap gap-1.5">
        {AI_PIECES.map((piece, i) => (
          <span key={piece} className="dos-rise" style={{ "--i": i + 3 } as React.CSSProperties}>
            <Tag>{piece}</Tag>
          </span>
        ))}
      </div>
      <Button size="sm" variant="outline" onClick={() => setRun(run + 1)}>
        <ThemaIcon name="refresh" /> Otra vez
      </Button>
    </div>
  );
}
