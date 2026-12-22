import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { TOUCH, missingPerSide } from "./mobileData";

/**
 * El blanco del dedo: el botón se dibuja al tamaño que elijas y el blanco invisible completa hasta 44
 * o 48. Tocar la zona deja una marca: verde si acertó, roja si no.
 */
const PLATFORMS = [
  { value: "ios", label: "iPhone" },
  { value: "android", label: "Android" },
];
/** Se dibuja al doble para verlo bien en una pantalla grande. */
const ZOOM = 2;
const MAX_TAPS = 12;

interface Tap {
  id: number;
  x: number;
  y: number;
  hit: "drawn" | "target" | "miss";
}

export function TouchLab() {
  const [platform, setPlatform] = React.useState<"ios" | "android">("ios");
  const [size, setSize] = React.useState(28);
  const [taps, setTaps] = React.useState<readonly Tap[]>([]);
  const target = Math.max(size, TOUCH[platform]);
  const gap = missingPerSide(size, TOUCH[platform]);
  const last = taps[taps.length - 1];

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const reach = Math.max(Math.abs(x), Math.abs(y)) / ZOOM;
    const hit = reach <= size / 2 ? "drawn" : reach <= target / 2 ? "target" : "miss";
    setTaps((prev) => [...prev.slice(1 - MAX_TAPS), { id: (prev[prev.length - 1]?.id ?? 0) + 1, x, y, hit }]);
  };

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_280px]">
      <div onPointerDown={onPointerDown} className="relative flex h-72 cursor-crosshair touch-manipulation select-none items-center justify-center overflow-hidden bg-surface-subtle">
        <span aria-hidden className="absolute rounded-2xl border-2 border-dashed border-primary/60 bg-primary/10 transition-all duration-fast motion-reduce:transition-none" style={{ width: target * ZOOM, height: target * ZOOM }} />
        <span aria-hidden className="relative flex items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all duration-fast motion-reduce:transition-none" style={{ width: size * ZOOM, height: size * ZOOM }}>
          <ThemaIcon name="more" tone="inverse" />
        </span>
        {taps.map((tap) => (
          <span
            key={tap.id}
            aria-hidden
            style={{ transform: `translate(${tap.x}px, ${tap.y}px)` }}
            className={cn("pointer-events-none absolute size-4 rounded-full border-2 border-background", tap.hit === "miss" ? "bg-destructive" : "bg-success")}
          />
        ))}
      </div>
      <div className="flex flex-col gap-6 border-t border-border/50 p-6 lg:border-l lg:border-t-0">
        <SegmentedControl ariaLabel="Teléfono" size="sm" fullWidth options={PLATFORMS} value={platform} onChange={(value) => setPlatform(value === "android" ? "android" : "ios")} />
        <div>
          <div className="mb-3 flex items-baseline justify-between text-sm">
            <span className="font-medium text-text-primary">Se dibuja</span>
            <span className="font-mono tabular-nums text-text-muted">{size}</span>
          </div>
          <Slider
            aria-label="Tamaño que se dibuja"
            min={16}
            max={56}
            step={2}
            value={[size]}
            onValueChange={([value]) => {
              setSize(value);
              setTaps([]);
            }}
          />
        </div>
        <dl className="grid grid-cols-2 gap-4">
          <Figure label="Se toca" value={`${target}`} />
          <Figure label="Falta por lado" value={`${gap}`} />
        </dl>
        <p aria-live="polite" className="text-sm leading-relaxed text-text-secondary">
          {!last && "Toca alrededor del botón: lo punteado también cuenta."}
          {last?.hit === "drawn" && "Acertaste en el botón."}
          {last?.hit === "target" && "Fuera del dibujo y aun así responde: es el blanco invisible."}
          {last?.hit === "miss" && "Aquí ya no responde. Si pasa seguido, separa más las piezas."}
        </p>
      </div>
    </GlowCard>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="mt-0.5 font-heading text-2xl font-bold tabular-nums text-text-primary">{value}</dd>
    </div>
  );
}
