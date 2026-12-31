import * as React from "react";
import { Heading, Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Una cita, texto a texto: la tarjeta se separa en láminas, una por cada texto de la escala, y se
 * vuelve a armar. Pasar por una capa la levanta y dice qué componente y tamaño lleva.
 */

const LAYERS = [
  { id: "base", label: "Tarjeta", code: "bg-card", note: "La superficie, el estado y la línea: lo que no es texto." },
  { id: "eyebrow", label: "Eyebrow", code: "text-[11px] uppercase", note: "Solo en el marco y la doc; 11 px en mayúsculas con aire." },
  { id: "title", label: "Título", code: "<Heading level={5}>", note: "18 / 26 px, semibold. El nombre que se busca con los ojos." },
  { id: "body", label: "Cuerpo", code: "<Text>", note: "14 / 20 px, el tamaño por defecto de la interfaz." },
  { id: "meta", label: "Meta", code: '<Text size="ui" tone="muted">', note: "13 px: la descripción que se lee debajo del nombre." },
  { id: "figure", label: "Cifra", code: '<Text size="xl" tabular>', note: "20 px con cifras de ancho fijo: no baila al cambiar." },
] as const;
type LayerId = (typeof LAYERS)[number]["id"];

const LAYER_GAP = 58;
const ENTER_MS = 1100;

/** La cita entera. Se pinta una vez por capa y cada vez solo se ve lo de esa capa. */
function CardBody({ show }: { show: LayerId }) {
  const only = (id: LayerId) => (id === show ? undefined : "invisible");
  return (
    <div className="absolute inset-0 flex flex-col p-6">
      <p className={cn("text-[11px] font-semibold uppercase tracking-[0.16em] text-primary", only("eyebrow"))}>Próxima cita · 10:30</p>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Heading level={5} className={only("title")}>
            Andrés Gómez
          </Heading>
          <Text className={cn("mt-1", only("body"))}>Corte clásico y barba con Mateo Ruiz</Text>
        </div>
        <Badge variant="positive" className={only("base")}>
          Confirmada
        </Badge>
      </div>
      <div className={cn("mt-auto border-t pt-4", show === "base" ? "border-border/60" : "border-transparent")}>
        <div className="flex items-end justify-between gap-4">
          <Text size="xs" tone="muted" className={only("meta")}>
            Recordatorio enviado por SMS ayer
          </Text>
          <Text size="xl" weight="semibold" tabular className={only("figure")}>
            $45.000
          </Text>
        </div>
      </div>
    </div>
  );
}

export function TypeAnatomy() {
  const [apart, setApart] = React.useState(true);
  const [lifted, setLifted] = React.useState<number | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Entra separada y se arma sola una vez.
  React.useEffect(() => {
    timer.current = setTimeout(() => setApart(false), ENTER_MS);
    return () => clearTimeout(timer.current);
  }, []);

  const lift = (index: number) => {
    clearTimeout(timer.current);
    setApart(true);
    setLifted(index);
  };
  const toggle = () => {
    clearTimeout(timer.current);
    setLifted(null);
    setApart((current) => !current);
  };
  const place = (index: number): React.CSSProperties => ({
    transform: `translateZ(${apart ? index * LAYER_GAP + (lifted === index ? 24 : 0) : 0}px)`,
    transitionDelay: `${(apart ? index : LAYERS.length - 1 - index) * 50}ms`,
    opacity: apart && lifted !== null && lifted !== index ? 0.3 : 1,
  });
  const active = lifted === null ? null : LAYERS[lifted];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
      <div className="flex h-[480px] items-center justify-center overflow-hidden [perspective:2000px]">
        <div
          className="relative h-[212px] w-full max-w-[380px] transition-transform duration-700 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{ transform: apart ? "translateY(120px) scale(0.8) rotateX(60deg) rotateZ(-14deg)" : "none" }}
        >
          {LAYERS.map((layer, index) => (
            <div key={layer.id} className="absolute inset-0 rounded-3xl transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none" style={place(index)}>
              {index === 0 ? (
                <span className="absolute inset-0 rounded-3xl border border-border/60 bg-card shadow-card" />
              ) : (
                <span
                  className={cn(
                    "pointer-events-none absolute inset-0 rounded-3xl border border-foreground/25 bg-foreground/[0.03] transition-opacity duration-500",
                    apart ? "opacity-100" : "opacity-0"
                  )}
                />
              )}
              <CardBody show={layer.id} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <ul className="flex flex-col gap-1" onPointerLeave={() => setLifted(null)}>
          {LAYERS.map((layer, index) => (
            <li key={layer.id}>
              <button
                type="button"
                onPointerEnter={() => lift(index)}
                onFocus={() => lift(index)}
                onBlur={() => setLifted(null)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  lifted === index ? "border-primary/60 bg-surface" : "border-transparent"
                )}
              >
                <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
                <span className="flex-1 text-sm font-semibold text-text-primary">{layer.label}</span>
                <code className="truncate font-mono text-[11px] text-text-muted">{layer.code}</code>
              </button>
            </li>
          ))}
        </ul>
        <p className="min-h-10 px-3 text-sm leading-relaxed text-text-secondary">{active ? active.note : "Pasa por una capa para levantarla."}</p>
        <Button variant="outline" size="sm" onClick={toggle} className="ml-3 self-start">
          <ThemaIcon name="layers" size="sm" />
          {apart ? "Armar la tarjeta" : "Ver las capas"}
        </Button>
      </div>
    </div>
  );
}
