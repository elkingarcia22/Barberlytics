import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { toHex, useCopy, useTokens } from "./colorTokens";

/**
 * En acción: una tarjeta de cita real que se desarma en capas, una por token, como las Superficies.
 * Cada capa es la misma tarjeta con solo su parte visible, así todas caen en su sitio exacto. Al
 * pasar por un token de la leyenda su capa se levanta y las demás se apagan; «Armar» la junta.
 */

type LayerId =
  | "background"
  | "surface"
  | "border"
  | "subtle"
  | "text"
  | "status"
  | "primary";

interface Layer {
  id: LayerId;
  token: string;
  cls: string;
  name: string;
  use: string;
  swatch: string;
}

/** De abajo arriba: el orden en que se apilan al desarmar. */
const LAYERS: readonly Layer[] = [
  {
    id: "background",
    token: "--color-bg-app",
    cls: "bg-background",
    name: "Fondo de app",
    use: "Lo que hay detrás de todo.",
    swatch: "bg-background",
  },
  {
    id: "surface",
    token: "--color-surface",
    cls: "bg-surface",
    name: "Superficie",
    use: "El cuerpo de la tarjeta.",
    swatch: "bg-surface",
  },
  {
    id: "border",
    token: "--color-border",
    cls: "border-border",
    name: "Borde",
    use: "Separa sin pesar.",
    swatch: "border-2 border-border bg-transparent",
  },
  {
    id: "subtle",
    token: "--color-surface-subtle",
    cls: "bg-surface-subtle",
    name: "Zona hundida",
    use: "Lo que va aparte: la nota.",
    swatch: "bg-surface-subtle",
  },
  {
    id: "text",
    token: "--color-text-primary",
    cls: "text-text-primary",
    name: "Texto",
    use: "Lo que se lee; el detalle en muted.",
    swatch: "bg-text-primary",
  },
  {
    id: "status",
    token: "--color-positive",
    cls: "text-success",
    name: "Estado",
    use: "Avisa cómo va la cita.",
    swatch: "bg-success",
  },
  {
    id: "primary",
    token: "--color-brand",
    cls: "bg-primary",
    name: "Primario",
    use: "La única acción que manda.",
    swatch: "bg-primary",
  },
];

/** Separación entre capas desarmadas y cuánto sube la que se mira. */
const LAYER_GAP_PX = 30;
const LIFT_PX = 28;

/** La tarjeta de cita, con solo la parte de `layer` a la vista (el resto ocupa su sitio, invisible). */
function AppointmentCard({ layer }: { layer: LayerId }) {
  const only = (id: LayerId) => (layer === id ? "" : "invisible");
  return (
    <div
      className={cn(
        "h-full rounded-3xl border",
        layer === "surface"
          ? "border-transparent bg-surface"
          : layer === "border"
            ? "border-border bg-transparent"
            : "border-transparent bg-transparent",
      )}
    >
      <div className="flex items-center gap-3 p-5">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary",
            only("primary"),
          )}
        >
          <ThemaIcon name="barberChair" className="size-5" />
        </span>
        <div className={cn("min-w-0 flex-1", only("text"))}>
          <p className="truncate font-semibold text-text-primary">
            Corte + barba
          </p>
          <p className="truncate text-sm text-text-muted">
            Hoy · 10:30 · Silla 2
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success",
            only("status"),
          )}
        >
          Confirmada
        </span>
      </div>
      <div
        className={cn(
          "mx-5 rounded-2xl p-4",
          layer === "subtle" && "bg-surface-subtle",
        )}
      >
        <p className={cn("text-xs text-text-muted", only("text"))}>
          Nota del barbero
        </p>
        <p className={cn("mt-1 text-sm text-text-secondary", only("text"))}>
          Degradado bajo, dejar volumen arriba.
        </p>
      </div>
      <div className="flex justify-end gap-2 p-5">
        <span
          className={cn(
            "rounded-xl border border-border px-3.5 py-2 text-sm font-medium text-text-primary",
            only("text"),
          )}
        >
          Reagendar
        </span>
        <span
          className={cn(
            "rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground",
            only("primary"),
          )}
        >
          Cobrar
        </span>
      </div>
    </div>
  );
}

function Stage({
  exploded,
  active,
}: {
  exploded: boolean;
  active: LayerId | null;
}) {
  return (
    <div className="relative flex h-[440px] w-full min-w-0 items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-surface-subtle/40 [perspective:1400px] max-sm:h-[380px]">
      {/* En pantallas chicas la tarjeta no se encoge (se rompería): se escala entera. */}
      <div className="[transform-style:preserve-3d] max-sm:scale-[0.72]">
        <div
          className="relative h-[250px] w-[360px] transition-transform duration-700 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{
            transform: exploded
              ? "rotateX(54deg) rotateZ(-14deg) translateY(56px)"
              : "none",
          }}
        >
          {LAYERS.map((layer, index) => {
            const lifted = exploded
              ? index * LAYER_GAP_PX + (active === layer.id ? LIFT_PX : 0)
              : 0;
            const dim = active !== null && active !== layer.id;
            return (
              <div
                key={layer.id}
                aria-hidden
                className={cn(
                  "absolute inset-0 transition-[transform,opacity] duration-500 ease-out-expo motion-reduce:transition-none",
                  layer.id === "background" &&
                    "-inset-6 rounded-[2rem] bg-background shadow-premium",
                  dim && "opacity-25",
                  active === layer.id &&
                    layer.id !== "background" &&
                    "rounded-3xl ring-1 ring-primary/70",
                )}
                style={{ transform: `translateZ(${lifted}px)` }}
              >
                {layer.id !== "background" && (
                  <AppointmentCard layer={layer.id} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ColorAnatomy() {
  const values = useTokens(LAYERS.map((layer) => layer.token));
  const [copied, copy] = useCopy();
  const [exploded, setExploded] = React.useState(true);
  const [active, setActive] = React.useState<LayerId | null>(null);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:items-center">
      <div className="flex min-w-0 flex-col gap-3">
        <Stage exploded={exploded} active={active} />
        <div
          role="radiogroup"
          aria-label="Vista de la tarjeta"
          className="relative flex self-center rounded-full border border-border/60 bg-card/70 p-1 text-xs font-semibold"
        >
          <span
            aria-hidden
            className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-primary transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
            style={{ transform: exploded ? "translateX(100%)" : "none" }}
          />
          {[
            { value: false, label: "Armada" },
            { value: true, label: "Desarmada" },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={exploded === option.value}
              onClick={() => setExploded(option.value)}
              className={cn(
                "relative w-28 rounded-full py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                exploded === option.value
                  ? "text-primary-foreground"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <ol className="flex flex-col" onPointerLeave={() => setActive(null)}>
        {[...LAYERS].reverse().map((layer) => {
          const hex = toHex(values[layer.token]);
          const on = active === layer.id;
          return (
            <li
              key={layer.id}
              className="border-b border-border/40 last:border-b-0"
            >
              <button
                type="button"
                onPointerEnter={() => {
                  setActive(layer.id);
                  setExploded(true);
                }}
                onFocus={() => {
                  setActive(layer.id);
                  setExploded(true);
                }}
                onBlur={() => setActive(null)}
                onClick={() => copy(layer.cls)}
                aria-label={`${layer.name}: ${layer.cls}. Copiar`}
                className="group relative flex w-full items-center gap-3 py-3 pl-4 pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-3 left-0 w-0.5 rounded-full bg-primary transition-transform duration-300",
                    on ? "scale-y-100" : "scale-y-0",
                  )}
                />
                <span
                  className={cn(
                    "size-8 shrink-0 rounded-lg border border-border/60 transition-transform duration-300",
                    layer.swatch,
                    on && "scale-110",
                  )}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "text-sm font-semibold transition-colors",
                      on ? "text-text-primary" : "text-text-secondary",
                    )}
                  >
                    {layer.name}
                  </span>
                  <span className="truncate text-xs text-text-muted">
                    {layer.use}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  <code className="font-mono text-[11px] text-text-primary">
                    {copied === layer.cls ? "Copiado" : layer.cls}
                  </code>
                  <span className="font-mono text-[11px] text-text-muted">
                    {hex}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
