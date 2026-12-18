import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { BarberPiece, BarberPole, CutLine, HairBurst, RotatingSeal, type BarberPieceKind } from "@/components/atmosphere";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Dos piezas de la página de marca: el tamaño del logo en una regla que se arrastra y las piezas
 * del oficio en una rejilla donde todas están vivas.
 */

/* ── Tamaños ───────────────────────────────────────────────────────────────────────────── */

const MIN_WORDMARK = 20;
const MIN_MARK = 16;
const SIZE_RANGE = { min: 12, max: 72 };

/** Se arrastra la altura: por debajo de 20 px el logotipo cede el sitio a la flecha sola. */
export function BrandSizes() {
  const [height, setHeight] = React.useState(40);
  const useMark = height < MIN_WORDMARK;
  const tooSmall = height < MIN_MARK;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
      <div className="flex h-[240px] items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-surface p-6 text-text-primary">
        <BarberlyticsLogo key={useMark ? "mark" : "word"} variant={useMark ? "mark" : "wordmark"} height={height} className={cn("dos-rise max-w-full", tooSmall && "opacity-40")} />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">Altura</span>
          <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">{height}px</span>
        </div>
        <Slider aria-label="Altura del logo" min={SIZE_RANGE.min} max={SIZE_RANGE.max} step={1} value={[height]} onValueChange={([value]) => setHeight(value)} />
        <p className="flex items-start gap-2 text-sm text-text-secondary">
          <ThemaIcon name={tooSmall ? "warning" : "check"} size="sm" tone={tooSmall ? "warning" : "positive"} className="mt-0.5 shrink-0" />
          {tooSmall ? "Por debajo de 16 px ni la flecha se lee." : useMark ? "Menos de 20 px: va la flecha sola." : "Desde 20 px va el logotipo completo."}
        </p>
      </div>
    </div>
  );
}

/* ── Piezas del oficio ─────────────────────────────────────────────────────────────────── */

function Tile({ name, index, className, children }: { name: string; index: number; className?: string; children: React.ReactNode }) {
  return (
    <figure
      className={cn("dos-rise relative flex h-[240px] items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-surface p-5", className)}
      style={{ "--i": index } as React.CSSProperties}
    >
      {children}
      <figcaption className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-wide text-text-muted">{name}</figcaption>
    </figure>
  );
}

const PIECES: readonly { kind: BarberPieceKind; name: string }[] = [
  { kind: "clipper", name: "Máquina" },
  { kind: "scissors", name: "Tijeras" },
  { kind: "comb", name: "Peine" },
  { kind: "razor", name: "Navaja" },
  { kind: "brush", name: "Brocha" },
  { kind: "chair", name: "Silla" },
  { kind: "spray", name: "Atomizador" },
  { kind: "dryer", name: "Secador" },
  { kind: "mirror", name: "Espejo" },
  { kind: "towel", name: "Toalla caliente" },
  { kind: "lotion", name: "Loción" },
];

/** Las piezas del oficio, todas vivas: cada una en su casilla con un gesto sencillo. */
export function BrandPiecesGrid() {
  const [cut, setCut] = React.useState(0);
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Tile name="Poste" index={0}>
        <BarberPole className="h-44" />
      </Tile>
      <Tile name="Sello" index={1}>
        <RotatingSeal size={150} />
      </Tile>
      {PIECES.map((piece, index) => (
        <Tile key={piece.kind} name={piece.name} index={Math.min(index + 2, 6)}>
          <BarberPiece kind={piece.kind} className="scale-75 sm:scale-100" />
        </Tile>
      ))}
      <Tile name="Línea de corte" index={6}>
        <CutLine className="w-full" />
      </Tile>
      <Tile name="El corte" index={6} className="col-span-2">
        <HairBurst key={cut} scissors density={8} className="absolute inset-0" />
        <Button className="relative" onClick={() => setCut((value) => value + 1)}>
          <ThemaIcon name="scissors" />
          Cortar
        </Button>
      </Tile>
    </div>
  );
}
