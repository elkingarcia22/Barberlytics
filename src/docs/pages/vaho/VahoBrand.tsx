import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { VahoLockup, VahoMark } from "./VahoMark";
import { VAHO_MARKS, type VahoMarkId } from "./vahoMarks";

/**
 * La marca del sistema de diseño: Vaho. Cuatro propuestas de icono; la elegida se ve en los
 * sitios donde vivirá (cabecera de la doc, pestaña del navegador, icono de app, portada).
 */

const SIZES = [96, 64, 40, 24, 16] as const;
const ROUND_LABEL = { 1: "Primera ronda", 2: "Segunda ronda", 3: "La retícula que se evapora", 4: "Capas que se evaporan", 5: "Tres capas", 6: "Nodos", 7: "La V que se evapora" } as const;

function Proposals({ round, selected, onSelect }: { round: 1 | 2 | 3 | 4 | 5 | 6 | 7; selected: VahoMarkId; onSelect: (id: VahoMarkId) => void }) {
  return (
    <div role="radiogroup" aria-label={ROUND_LABEL[round]} className={cn("grid gap-4 sm:grid-cols-2", round === 1 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
      {VAHO_MARKS.filter((mark) => mark.round === round).map((mark, index) => {
        const active = mark.id === selected;
        return (
          <button
            key={mark.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(mark.id)}
            className={cn(
              "group flex flex-col overflow-hidden rounded-3xl border text-left transition-[transform,border-color] duration-fast ease-out-expo hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0",
              active ? "border-primary" : "border-border/60 hover:border-primary/40"
            )}
          >
            <span className={cn("relative flex items-center justify-center bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.16),transparent_65%)]", round >= 3 ? "h-56" : "h-44")}>
              <span className="absolute left-4 top-3 font-mono text-xs text-text-muted">0{index + 1}</span>
              <VahoMark variant={mark.id} size={round >= 6 ? 112 : round >= 3 ? 128 : 88} animated />
            </span>
            <span className={cn("flex flex-1 flex-col gap-1 border-t p-4", active ? "border-primary/40 bg-primary/10" : "border-border/60 bg-card")}>
              <span className="flex items-center justify-between gap-2 font-semibold text-text-primary">
                {mark.name}
                <span className={cn("size-2 rounded-full", active ? "bg-primary" : "bg-border")} />
              </span>
              <span className="text-sm text-text-secondary">{mark.idea}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const FINALISTS: ReadonlyArray<{ id: VahoMarkId; note: string }> = [
  { id: "nodo-arbol", note: "La raíz aparece, las ramas crecen desde ella y llegan los dos nodos." },
  { id: "uve-voluta", note: "La V se descubre del vértice a los rizos, como el vaho que sube." },
];

/** Las dos que quedan, en grande: la entrada se ve una vez al aparecer y se puede repetir. */
function Finalists({ selected, onSelect }: { selected: VahoMarkId; onSelect: (id: VahoMarkId) => void }) {
  const [take, setTake] = React.useState(0);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        {FINALISTS.map((finalist) => {
          const mark = VAHO_MARKS.find((item) => item.id === finalist.id);
          const active = finalist.id === selected;
          return (
            <button
              key={finalist.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(finalist.id)}
              className={cn(
                "flex flex-col overflow-hidden rounded-3xl border text-left transition-[border-color] duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-primary" : "border-border/60 hover:border-primary/40"
              )}
            >
              <span className="flex h-80 flex-col items-center justify-center gap-8 bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.2),transparent_65%)]">
                <VahoMark key={`${finalist.id}-${take}`} variant={finalist.id} size={150} animated />
                <VahoLockup key={`lock-${finalist.id}-${take}`} variant={finalist.id} size={34} animated />
              </span>
              <span className={cn("flex flex-col gap-1 border-t p-5", active ? "border-primary/40 bg-primary/10" : "border-border/60 bg-card")}>
                <span className="font-semibold text-text-primary">{mark?.name}</span>
                <span className="text-sm text-text-secondary">{finalist.note}</span>
              </span>
            </button>
          );
        })}
      </div>
      <Button variant="outline" className="self-start" onClick={() => setTake((value) => value + 1)}>
        <ThemaIcon name="refresh" size="sm" />
        Ver la entrada otra vez
      </Button>
    </div>
  );
}

function Cover({ variant }: { variant: VahoMarkId }) {
  return (
    <GlowCard className="flex min-h-[320px] flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.22),transparent_60%)] p-10 text-center">
      <VahoLockup key={variant} variant={variant} size={72} animated className="dos-rise" />
      <p className="max-w-md text-text-secondary">El sistema de diseño de Barberlytics. Lo que se queda en el espejo después de la toalla caliente: suave, cálido y de la casa.</p>
    </GlowCard>
  );
}

function InContext({ variant }: { variant: VahoMarkId }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <GlowCard className="flex flex-col gap-3 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Cabecera de la doc</p>
        <div className="flex items-center justify-between rounded-2xl bg-surface-subtle px-4 py-3">
          <VahoLockup variant={variant} size={26} tagline="Sistema de diseño · v0.1" />
          <ThemaIcon name="search" size="sm" tone="muted" />
        </div>
      </GlowCard>

      <GlowCard className="flex flex-col gap-3 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Pestaña del navegador</p>
        <div className="flex items-end gap-1 rounded-2xl bg-surface-subtle px-3 pt-3">
          <span className="flex items-center gap-2 rounded-t-xl bg-card px-3 py-2 text-sm text-text-primary">
            <VahoMark variant={variant} size={16} />
            Vaho — Sistema de diseño
            <ThemaIcon name="close" size="xs" tone="muted" />
          </span>
          <span className="flex items-center gap-2 px-3 py-2 text-sm text-text-muted">Barberlytics</span>
        </div>
      </GlowCard>

      <GlowCard className="flex flex-col gap-3 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Icono de app</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-20 items-center justify-center rounded-[22px] bg-primary shadow-card">
            <VahoMark variant={variant} size={48} inverse />
          </span>
          <span className="flex size-20 items-center justify-center rounded-[22px] bg-surface-inverse shadow-card">
            <VahoMark variant={variant} size={48} />
          </span>
          <span className="flex size-20 items-center justify-center rounded-[22px] border border-border/60 bg-card shadow-card">
            <VahoMark variant={variant} size={48} />
          </span>
        </div>
      </GlowCard>

      <GlowCard className="flex flex-col gap-3 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">De grande a diminuto</p>
        <div className="flex items-end gap-5">
          {SIZES.map((size) => (
            <span key={size} className="flex flex-col items-center gap-2">
              <VahoMark variant={variant} size={size} />
              <span className="font-mono text-xs text-text-muted">{size}</span>
            </span>
          ))}
        </div>
      </GlowCard>
    </div>
  );
}

function Meaning() {
  const items = [
    { n: "01", title: "El nombre", body: "Vaho es el aliento tibio que empaña el espejo. En la barbería aparece con la toalla caliente: el momento en que te cuidan." },
    { n: "02", title: "La forma", body: "Trazos redondos que suben. Nada de esquinas: el vapor no tiene aristas." },
    { n: "03", title: "El color", body: "El primario del tema, que se aclara al subir como el vapor que se disipa. Cambia el tema y cambia la marca." },
    { n: "04", title: "La palabra", body: "«vaho» en minúsculas, con la tipografía de títulos. Corta, se dice igual en todas partes." },
  ];
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.n} className="flex gap-4">
          <span className="font-mono text-xs text-primary">{item.n}</span>
          <div>
            <p className="font-semibold text-text-primary">{item.title}</p>
            <p className="text-sm text-text-secondary">{item.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function VahoBrand() {
  const [selected, setSelected] = React.useState<VahoMarkId>("nodo-arbol");
  const current = VAHO_MARKS.find((mark) => mark.id === selected) ?? VAHO_MARKS[0];

  const groups: DosGroup[] = [
    {
      id: "icono",
      label: "Icono",
      sections: [
        { id: "elegidas", title: "Las dos que quedan", lead: "El árbol y la V con voluta, sin animación en bucle: entran una sola vez, al aparecer. Toca una para verla en el resto de la página.", content: <Finalists selected={selected} onSelect={setSelected} /> },
        { id: "nodos", title: "Nodos", lead: "Los nodos solos, sin humo: lo firme abajo y, al subir, cada nodo más claro o en contorno. Así se evapora sin dibujar vapor. Toca una: el resto de la página se pinta con ella.", content: <Proposals round={6} selected={selected} onSelect={setSelected} /> },
        { id: "uve", title: "La V que se evapora", lead: "La inicial de Vaho, en cinco versiones sencillas: se desvanece, se deshace en puntos, en capas, con voluta o calada en un sello.", content: <Proposals round={7} selected={selected} onSelect={setSelected} /> },
        { id: "tres-capas", title: "Tres capas", lead: "La pila que se evapora, simplificada para logo: abajo la capa firme, en medio la misma con opacidad, arriba solo la línea.", content: <Proposals round={5} selected={selected} onSelect={setSelected} /> },
        { id: "capas", title: "Capas que se evaporan", lead: "La cuarta ronda, de donde sale la pila.", content: <Proposals round={4} selected={selected} onSelect={setSelected} /> },
        { id: "reticula", title: "La retícula que se evapora", lead: "La tercera ronda: cinco versiones de la retícula.", content: <Proposals round={3} selected={selected} onSelect={setSelected} /> },
        { id: "propuestas", title: "Vapor y sistema", lead: "La segunda ronda: vaho y piezas de sistema, en versión simple.", content: <Proposals round={2} selected={selected} onSelect={setSelected} /> },
        { id: "primeras", title: "La primera ronda", lead: "Solo vapor, sin nada de sistema. Siguen aquí para comparar.", content: <Proposals round={1} selected={selected} onSelect={setSelected} /> },
        { id: "portada", title: "La marca", lead: `«${current.name}» con la palabra, como abriría la doc.`, content: <Cover variant={selected} /> },
      ],
    },
    {
      id: "contexto",
      label: "En contexto",
      sections: [{ id: "donde-vive", title: "Dónde vive", lead: "Los sitios donde aparecerá: si se lee en 16 px y sobre el primario, sirve.", content: <InContext variant={selected} /> }],
    },
    {
      id: "significado",
      label: "Significado",
      sections: [{ id: "por-que", title: "Por qué Vaho", content: <Meaning /> }],
    },
  ];

  return (
    <DosDocLayout
      title="Vaho"
      lead="La marca del sistema de diseño: el vaho del espejo de la barbería."
      chips={
        <>
          <DosChip>Propuesta</DosChip>
          <DosChip>{VAHO_MARKS.length} propuestas</DosChip>
        </>
      }
      groups={groups}
    />
  );
}
