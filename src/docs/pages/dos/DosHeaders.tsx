import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DosChip } from "./DosDocLayout";
import { BlockTitle } from "./DosBits";
import { Vapor, type VaporShape } from "@/components/atmosphere";
import "./dos.css";

/**
 * Cabeceras y fondos de página de la familia «Vapor». Todas parten de la «Bruma lateral»: el
 * mismo marco, el humo a media fuerza y el texto en una zona limpia. Muestran la misma ficha
 * (Botón) para compararse solo por dónde vive el vapor.
 */

const rise = (i: number) => ({ "--i": i }) as React.CSSProperties;

function Copy() {
  return (
    <div className="relative">
      <p className="dos-rise text-xs font-medium text-text-muted" style={rise(0)}>
        Componentes · Acciones
      </p>
      <h2 className="dos-rise mt-2 font-heading text-[clamp(2.6rem,1.4rem+3.6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.035em] text-text-primary" style={rise(1)}>
        Botón
      </h2>
      <p className="dos-rise mt-3 max-w-md text-[15px] leading-relaxed text-text-secondary" style={rise(2)}>
        Todo lo que dispara una acción: guardar una cita, cobrar, reagendar.
      </p>
      <div className="dos-rise mt-4 flex flex-wrap items-center gap-2" style={rise(3)}>
        <DosChip icon={<span className="size-1.5 rounded-full bg-success" />}>Estable</DosChip>
        <DosChip>6 variantes · 8 tamaños</DosChip>
      </div>
    </div>
  );
}

/** La pieza en vivo que acompaña a la cabecera. */
function Sample({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-card/75 p-3 shadow-card backdrop-blur-xl", className)}>
      <Button>
        <ThemaIcon name="calendar" />
        Agendar cita
      </Button>
      <Button variant="outline">Reagendar</Button>
    </div>
  );
}

type Clear = "left" | "none";

/**
 * El marco de la Bruma lateral, para todas: borde fino, radio grande y el vapor detrás.
 * `clear` limpia el humo hacia la izquierda para que el texto se lea.
 */
function MistHeader({ label, shape, clear = "left" }: { label: string; shape: VaporShape; clear?: Clear }) {
  return (
    <section aria-label={label} className="relative isolate overflow-hidden rounded-[32px] border border-border/60 bg-background px-6 py-12 sm:px-10 sm:py-14">
      <Vapor shape={shape} className="-z-10" />
      {clear === "left" && <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/70 to-transparent" />}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <Copy />
        <Sample className="dos-rise justify-self-start lg:justify-self-end" />
      </div>
    </section>
  );
}

const HEADERS: readonly { name: string; note: string; shape: VaporShape; clear?: Clear; chosen?: boolean }[] = [
  { name: "Bruma lateral", note: "El vapor sube por la derecha, detrás de la pieza; el texto queda limpio.", shape: "side", chosen: true },
  { name: "Columna", note: "Un hilo de vapor que sale de detrás de la pieza y sube meciéndose. Empújalo con el cursor.", shape: "column" },
  { name: "Bruma baja", note: "El vapor se queda pegado al suelo de la cabecera, más fuerte a la derecha.", shape: "floor" },
  { name: "Esquina", note: "Un halo que se asoma por la esquina de arriba y se abre hacia el centro.", shape: "corner" },
  { name: "Velo", note: "Vapor en toda la cabecera a un cuarto de fuerza: textura, no protagonista.", shape: "veil", clear: "none" },
];

/* ── Fondos de página ─────────────────────────────────────────────────────────────────── */

const MOCK_STATS = [
  { label: "Activos", value: 184 },
  { label: "Por volver", value: 23 },
  { label: "Nuevos", value: 12 },
] as const;

const MOCK_PEOPLE = ["Andrés Rojas", "Julián Pérez", "Mateo Gómez", "Tomás Díaz"] as const;

/** Una página de mentira encima del fondo, para juzgarlo con contenido delante. */
function PageMock() {
  return (
    <div className="relative flex h-full flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] text-text-muted">Operación</p>
          <p className="font-heading text-2xl font-bold text-text-primary">Clientes</p>
        </div>
        <Button size="sm" tabIndex={-1}>
          <ThemaIcon name="plus" />
          Nuevo cliente
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {MOCK_STATS.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border/60 bg-card/85 p-3 backdrop-blur">
            <p className="truncate text-[11px] text-text-muted">{stat.label}</p>
            <p className="font-heading text-xl font-bold text-text-primary">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="flex-1 space-y-1 rounded-2xl border border-border/60 bg-card/85 p-3 backdrop-blur">
        {MOCK_PEOPLE.map((name) => (
          <div key={name} className="flex items-center gap-3 rounded-xl px-2 py-1.5">
            <span className="size-7 rounded-full bg-muted" />
            <span className="text-sm text-text-primary">{name}</span>
            <span className="ml-auto h-2 w-16 rounded-full bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

const BACKGROUNDS: readonly { name: string; note: string; shape: VaporShape }[] = [
  { name: "Niebla", note: "Una nube arriba a la derecha que vaga por su rincón y se inclina hacia el cursor.", shape: "fog" },
  { name: "Techo", note: "El vapor se acumula arriba y se disuelve antes del contenido.", shape: "ceiling" },
  { name: "Margen", note: "Un hilo sube despacio por el borde derecho, fuera de lo que se lee.", shape: "margin" },
  { name: "Halo", note: "El vapor solo aparece alrededor del cursor, como el aliento en un espejo.", shape: "halo" },
];

function PageBackground({ name, note, shape }: { name: string; note: string; shape: VaporShape }) {
  return (
    <article className="space-y-3">
      <section aria-label={`Fondo ${name}`} className="relative isolate h-[400px] overflow-hidden rounded-[28px] border border-border/60 bg-background">
        <Vapor shape={shape} className="-z-10" />
        <PageMock />
      </section>
      <div>
        <h3 className="font-heading text-lg font-bold text-text-primary">{name}</h3>
        <p className="text-sm text-text-secondary">{note}</p>
      </div>
    </article>
  );
}

export function DosHeaders() {
  return (
    <div className="space-y-section pb-16">
      <header className="max-w-2xl">
        <p className="dos-rise text-xs font-medium text-text-muted" style={rise(0)}>
          Diseño nuevo · Propuestas
        </p>
        <h1 className="dos-rise mt-2 font-heading text-[clamp(2.4rem,1.4rem+3vw,4rem)] font-bold leading-[0.95] tracking-[-0.035em] text-text-primary" style={rise(1)}>
          Cabeceras de <span className="dos-ink">vapor</span>
        </h1>
        <p className="dos-rise mt-4 text-base leading-relaxed text-text-secondary sm:text-lg" style={rise(2)}>
          El vapor de la portada llevado a las páginas de dentro, siempre discreto: se queda en un borde o sube en un hilo para que el título mande. Mueve el cursor encima de cada una.
        </p>
      </header>

      <div className="space-y-8">
        <BlockTitle index="01" title="Cabeceras" lead="Todas en el marco de la Bruma lateral; cambia solo dónde vive el vapor." />
        {HEADERS.map((header) => (
          <article key={header.name} className="space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="font-heading text-xl font-bold text-text-primary">{header.name}</h3>
              {header.chosen && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">Elegida</span>}
              <p className="text-sm text-text-secondary">{header.note}</p>
            </div>
            <MistHeader label={header.name} shape={header.shape} clear={header.clear} />
          </article>
        ))}
      </div>

      <div className="space-y-8">
        <BlockTitle index="02" title="Fondos de página" lead="Para las pantallas de trabajo: el vapor detrás del contenido, sin competir con él." />
        <div className="grid gap-8 md:grid-cols-2">
          {BACKGROUNDS.map((background) => (
            <PageBackground key={background.name} {...background} />
          ))}
        </div>
      </div>
    </div>
  );
}
