import * as React from "react";
import { Vapor, type VaporShape } from "@/components/atmosphere";
import { Text } from "@/components/typography";
import { cn } from "@/lib/utils";
import { Stage } from "./fixtures";

interface BackdropOption {
  shape: VaporShape;
  name: string;
  note: string;
}

/** Los fondos de pantalla guardados: el vapor discreto y los fondos de módulo. Sus nombres son los que se usan para pedirlos. */
const FAMILIES: readonly { label: string; options: readonly BackdropOption[] }[] = [
  {
    label: "Vapor",
    options: [
      { shape: "fog", name: "Niebla", note: "Una nube arriba a la derecha que vaga por su rincón y se inclina hacia el cursor." },
      { shape: "ceiling", name: "Techo", note: "El vapor se acumula arriba y se disuelve antes del contenido." },
      { shape: "margin", name: "Margen", note: "Un hilo de vapor sube despacio por el borde derecho, fuera de lo que se lee." },
      { shape: "halo", name: "Halo", note: "El vapor solo aparece alrededor del cursor, como el aliento en un espejo." },
    ],
  },
  {
    label: "Fondos de módulo",
    options: [
      { shape: "silk", name: "Seda", note: "Pliegues de satén que respiran; el cursor les saca un brillo." },
      { shape: "aurora", name: "Aurora", note: "Cortinas de luz que cuelgan del techo y ondean." },
      { shape: "showcase", name: "Vitrina", note: "Un haz de luz cálida en diagonal, como en un escaparate." },
      { shape: "brushed", name: "Metal cepillado", note: "Una veta finísima; el reflejo sigue al cursor." },
      { shape: "threads", name: "Hilos de luz", note: "Tres hilos finísimos que cruzan la página despacio." },
      { shape: "neon", name: "Gradiente vivo", note: "Un degradado de marca que gira despacio en una esquina." },
      { shape: "edge", name: "Luz de borde", note: "Una línea de luz recorre el borde de arriba." },
      { shape: "moire", name: "Moaré", note: "Dos tramas finísimas que se cruzan, como el sello de agua de un billete." },
      { shape: "grid", name: "Rejilla fina", note: "Una cuadrícula de un píxel que solo se revela alrededor del cursor." },
      { shape: "hair", name: "Rayo con cabello", note: "El de la app hoy: un rayo de luz y cabello corto que cae al mover el cursor." },
    ],
  },
];

const ALL = FAMILIES.flatMap((family) => family.options);

/**
 * Una sola vista grande y un botón por fondo: así se comparan de uno en uno sin abrir un lienzo
 * WebGL por cada uno (el navegador limita cuántos puede haber a la vez).
 */
export function BackdropGallery() {
  const [shape, setShape] = React.useState<VaporShape>("margin");
  const current = ALL.find((option) => option.shape === shape) ?? ALL[0];

  return (
    <div className="flex w-full flex-col gap-4">
      <Stage className="isolate overflow-visible rounded-none border-0 bg-transparent min-h-[360px]">
        <Vapor key={current.shape} shape={current.shape} className="-z-10" />
        <div className="relative flex min-h-[360px] flex-col justify-end gap-1 p-section">
          <p className="font-heading text-2xl font-bold text-text-primary">{current.name}</p>
          <Text variant="muted">{current.note}</Text>
        </div>
      </Stage>
      {FAMILIES.map((family) => (
        <div key={family.label} className="flex flex-col gap-2">
          <p className="text-xs font-medium text-text-muted">{family.label}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={family.label}>
            {family.options.map((option) => (
              <button
                key={option.shape}
                type="button"
                aria-pressed={option.shape === shape}
                onClick={() => setShape(option.shape)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  option.shape === shape ? "border-primary bg-primary text-primary-foreground" : "border-border/60 text-text-secondary hover:bg-muted"
                )}
              >
                {option.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
