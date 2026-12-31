import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { defineEntry, definePlayground } from "../types";
import { scrollAreaVisual } from "./visuals/structureVisuals";

// De 8:00 a. m. a 10:30 p. m., cada 30 minutos.
const SLOTS = Array.from({ length: 30 }, (_, index) => {
  const minutes = 8 * 60 + index * 30;
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "a. m." : "p. m."}`;
});
const SERVICES = ["Corte clásico", "Fade", "Corte niño", "Arreglo de barba", "Afeitado clásico", "Corte + barba", "Diseño de cejas", "Lavado"];

const CLIENTS = [
  "Andrés Rojas", "Camilo Duarte", "Felipe Arango", "Julián Pardo", "Mateo Salazar", "Santiago Mejía", "Nicolás Vélez",
  "Sebastián Castro", "Daniel Ospina", "Tomás Herrera", "Esteban Ríos", "Juan Pablo Gil", "Mariana Torres", "David Cárdenas",
];
const SCROLL_TYPES = ["hover", "always", "auto", "scroll"] as const;
type ScrollType = (typeof SCROLL_TYPES)[number];

export const scrollAreaEntry = defineEntry({
  id: "scroll-area",
  name: "ScrollArea",
  group: "ui",
  description:
    "Contenedor con scroll y barra personalizada de 10px que aparece solo al desplazarse, coherente entre navegadores. Úsalo en listas y paneles con altura fija: sidebars, listas de resultados, carruseles de tarjetas.",
  importPath: 'import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"',
  sourcePath: "src/components/ui/scroll-area.tsx",
  status: "stable",
  tags: ["radix"],
  playground: definePlayground({
    controls: {
      type: { type: "select", label: "Barra (type)", options: SCROLL_TYPES, default: "hover" },
      orientation: { type: "select", label: "Dirección", options: ["vertical", "horizontal"], default: "vertical" },
      height: { type: "number", label: "Alto (px)", default: 224, min: 120, max: 360, step: 8 },
    },
    render: ({ type, orientation, height }) =>
      orientation === "vertical" ? (
        <ScrollArea type={type as ScrollType} style={{ height }} className="w-60 rounded-xl border border-border/60 bg-surface">
          <div className="p-3">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Clientes de hoy</h4>
            {CLIENTS.map((client) => (
              <div key={client}>
                <div className="py-1.5 text-sm text-text-primary">{client}</div>
                <Separator />
              </div>
            ))}
          </div>
        </ScrollArea>
      ) : (
        <ScrollArea type={type as ScrollType} className="w-full max-w-md whitespace-nowrap rounded-xl border border-border/60 bg-surface">
          <div className="flex w-max gap-2 p-3">
            {CLIENTS.map((client) => (
              <span key={client} className="rounded-full border border-border/60 bg-background px-3 py-1 text-sm text-text-primary">
                {client}
              </span>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      ),
    code: ({ type, orientation, height }) => {
      const typeProp = type !== "hover" ? ` type="${type}"` : "";
      return orientation === "vertical"
        ? `<ScrollArea${typeProp} className="h-[${height}px] w-60 rounded-xl border border-border/60 bg-surface">
  <div className="p-3">
    {clients.map((client) => (
      <React.Fragment key={client}>
        <div className="py-1.5 text-sm">{client}</div>
        <Separator />
      </React.Fragment>
    ))}
  </div>
</ScrollArea>`
        : `<ScrollArea${typeProp} className="w-full whitespace-nowrap rounded-xl border border-border/60 bg-surface">
  <div className="flex w-max gap-2 p-3">
    {clients.map((client) => (
      <span key={client} className="rounded-full border px-3 py-1 text-sm">{client}</span>
    ))}
  </div>
  <ScrollBar orientation="horizontal" />
</ScrollArea>`;
    },
  }),
  examples: [
    {
      id: "vertical",
      title: "Lista vertical",
      description: "Fija la altura en el ScrollArea; el viewport hereda el radio del borde.",
      code: `<ScrollArea className="h-64 w-56 rounded-xl border border-border/60 bg-surface">
  <div className="p-3">
    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Horas libres</h4>
    {slots.map((slot) => (
      <React.Fragment key={slot}>
        <div className="py-1.5 text-sm">{slot}</div>
        <Separator />
      </React.Fragment>
    ))}
  </div>
</ScrollArea>`,
      render: () => (
        <ScrollArea className="h-64 w-56 rounded-xl border border-border/60 bg-surface">
          <div className="p-3">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-muted">Horas libres</h4>
            {SLOTS.map((slot) => (
              <div key={slot}>
                <div className="py-1.5 text-sm text-text-primary">{slot}</div>
                <Separator />
              </div>
            ))}
          </div>
        </ScrollArea>
      ),
    },
    {
      id: "horizontal",
      title: "Horizontal",
      description: "Añade un `ScrollBar orientation=\"horizontal\"` y deja que el contenido desborde en ancho.",
      code: `<ScrollArea className="w-full whitespace-nowrap rounded-xl border border-border/60 bg-surface">
  <div className="flex w-max gap-3 p-3">
    {services.map((service) => (
      <figure key={service} className="w-40 shrink-0 rounded-lg border border-border/60 bg-background p-3">
        <div className="mb-2 h-20 rounded-md bg-primary/10" />
        <figcaption className="text-sm font-medium">{service}</figcaption>
      </figure>
    ))}
  </div>
  <ScrollBar orientation="horizontal" />
</ScrollArea>`,
      layout: "stretch",
      render: () => (
        <ScrollArea className="w-full whitespace-nowrap rounded-xl border border-border/60 bg-surface">
          <div className="flex w-max gap-3 p-3">
            {SERVICES.map((service) => (
              <figure key={service} className="w-40 shrink-0 rounded-lg border border-border/60 bg-background p-3">
                <div className="mb-2 h-20 rounded-md bg-primary/10" />
                <figcaption className="text-sm font-medium text-text-primary">{service}</figcaption>
              </figure>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      ),
    },
    {
      id: "text",
      title: "Texto largo",
      description: "Para términos, descripciones o notas largas dentro de un diálogo.",
      code: `<ScrollArea className="h-40 w-full max-w-md rounded-xl border border-border/60 bg-surface p-4 text-sm leading-relaxed">
  <p>…</p>
</ScrollArea>`,
      render: () => (
        <ScrollArea className="h-40 w-full max-w-md rounded-xl border border-border/60 bg-surface p-4 text-sm leading-relaxed text-text-secondary">
          {Array.from({ length: 6 }, (_, index) => (
            <p key={index} className="mb-3 last:mb-0">
              Puedes cancelar la cita sin costo hasta 2 horas antes. Si llegas más de 10 minutos tarde, puede que pase el siguiente turno. Párrafo {index + 1}.
            </p>
          ))}
        </ScrollArea>
      ),
    },
  ],
  props: [
    { name: "className", type: "string", description: "Va en la raíz: aquí se fija la altura o el ancho máximos." },
    { name: "children", type: "React.ReactNode", description: "Contenido del viewport." },
    { name: "type", type: '"auto" | "always" | "scroll" | "hover"', default: '"hover"', description: "Cuándo se muestra la barra (prop de Radix)." },
    { name: "ScrollBar.orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "La vertical ya viene incluida; añade una horizontal cuando el contenido desborde en ancho." },
  ],
  choose: {
    when: ["Una zona de alto fijo se desplaza por dentro, como una lista o un panel."],
    instead: [
      { need: "La persona ajusta el tamaño de la zona", use: "resizable" },
      { need: "El contenido va en un panel lateral", use: "drawer-shell" },
    ],
  },
  guidelines: {
    do: ["Fija la altura en el ScrollArea, no en el contenido.", "Usa `w-max` en el contenido cuando el scroll es horizontal.", "Redondea el ScrollArea y el viewport heredará el radio."],
    dont: ["No anides ScrollAreas: confunde el scroll con la rueda.", "No lo uses para la página entera; es para regiones."],
  },
  related: ["separator", "table", "sheet"],
  visual: scrollAreaVisual,
});
