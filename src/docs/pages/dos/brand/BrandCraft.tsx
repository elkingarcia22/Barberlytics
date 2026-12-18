import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { BarberGlyph, BarberPole, CutLine, HairBurst, RotatingSeal } from "@/components/atmosphere";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { ClipperMachine } from "../ClipperMachine";

/**
 * Dos piezas de la página de marca con el molde de Color: las piezas del oficio en franjas que se
 * abren (la abierta está viva) y el tamaño del logo en una regla que se arrastra.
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

/* ── Atmósfera ─────────────────────────────────────────────────────────────────────────── */

const PIECES = [
  { id: "poste", name: "Poste", code: "<BarberPole />", use: "El poste que gira. En la landing y en la entrada, no en pantallas de trabajo." },
  { id: "sello", name: "Sello", code: "<RotatingSeal />", use: "Un sello con el texto girando alrededor de un icono." },
  { id: "maquina", name: "Máquina", code: "<ClipperMachine />", use: "Zumba al pasar por encima." },
  { id: "corte", name: "El corte", code: "<HairBurst scissors />", use: "Una ráfaga de pelo y tijeras para celebrar algo." },
  { id: "glifos", name: "Glifos", code: "<BarberGlyph />", use: "El peine y la navaja, sueltos y flotando." },
  { id: "linea", name: "Línea de corte", code: "<CutLine />", use: "Separa dos bloques como una línea de tijera." },
] as const;
type PieceId = (typeof PIECES)[number]["id"];

function PieceLive({ id }: { id: PieceId }) {
  const [cut, setCut] = React.useState(0);
  if (id === "poste") return <BarberPole className="h-40" />;
  if (id === "sello")
    return (
      <RotatingSeal text="BARBERLYTICS · DESDE 2026 · " size={150}>
        <ThemaIcon name="scissors" className="size-8 text-primary" />
      </RotatingSeal>
    );
  if (id === "maquina") return <ClipperMachine />;
  if (id === "corte")
    return (
      <>
        <HairBurst key={cut} scissors density={8} className="absolute inset-0" />
        <Button asChild>
          {/* La franja ya es un botón: aquí va un span que hace de botón para no anidar dos. */}
          <span
            role="button"
            tabIndex={0}
            className="relative"
            onClick={(event) => {
              event.stopPropagation();
              setCut((value) => value + 1);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              event.stopPropagation();
              setCut((value) => value + 1);
            }}
          >
            <ThemaIcon name="scissors" />
            Cortar
          </span>
        </Button>
      </>
    );
  if (id === "glifos")
    return (
      <span className="flex items-center gap-8">
        <BarberGlyph kind="comb" className="h-14 w-auto text-text-primary" floating />
        <BarberGlyph kind="razor" className="h-14 w-auto text-text-primary" floating />
      </span>
    );
  return <CutLine className="w-full" />;
}

/** Las piezas del oficio en franjas: solo la abierta está viva, las demás esperan con su nombre. */
export function BrandAtmosphere() {
  const [open, setOpen] = React.useState<PieceId>("poste");
  const current = PIECES.find((item) => item.id === open) ?? PIECES[0];
  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Piezas del oficio" className="flex h-[560px] flex-col gap-2 sm:h-[300px] sm:flex-row">
        {PIECES.map((item, index) => {
          const selected = item.id === open;
          return (
            <div
              key={item.id}
              role="radio"
              aria-checked={selected}
              tabIndex={0}
              onClick={() => setOpen(item.id)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                setOpen(item.id);
              }}
              className={cn(
                "dos-spill relative flex min-h-0 min-w-0 basis-0 cursor-pointer items-center justify-center overflow-hidden rounded-3xl border bg-surface p-5 transition-[flex-grow,border-color] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
                selected ? "grow-[4.5] cursor-default border-primary/50" : "grow border-border/60 hover:grow-[1.25]"
              )}
              style={{ "--i": index } as React.CSSProperties}
            >
              {selected ? (
                <div key={item.id} className="dos-rise flex size-full items-center justify-center">
                  <PieceLive id={item.id} />
                </div>
              ) : (
                <span className="truncate text-sm font-semibold text-text-secondary sm:[writing-mode:vertical-rl] sm:rotate-180">{item.name}</span>
              )}
            </div>
          );
        })}
      </div>
      <div key={current.id} className="dos-rise flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{current.name}</p>
          <p className="text-sm text-text-secondary">{current.use}</p>
        </div>
        <code className="rounded-full border border-border/60 px-3 py-1.5 font-mono text-xs text-text-secondary">{current.code}</code>
      </div>
    </div>
  );
}
