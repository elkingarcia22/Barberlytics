import * as React from "react";
import { Bell } from "@/icons/glyphs/Bell";
import { Eye } from "@/icons/glyphs/Eye";
import { EyeOff } from "@/icons/glyphs/EyeOff";
import { Pin } from "@/icons/glyphs/Pin";
import { Star } from "@/icons/glyphs/Star";
import { Toggle } from "@/components/ui/toggle";
import { defineEntry, definePlayground } from "../types";
import { toggleVisual } from "./visuals/selectionVisuals";

const VARIANTS = ["default", "outline"] as const;
type Variant = (typeof VARIANTS)[number];
const SIZES = ["sm", "default", "lg"] as const;
type Size = (typeof SIZES)[number];

function PinnedAppointment() {
  const [pinned, setPinned] = React.useState(false);
  return (
    <div className="flex w-full max-w-sm items-center justify-between rounded-xl border border-border/60 bg-surface px-4 py-3">
      <div className="flex flex-col">
        <span className="text-sm font-medium text-text-primary">Andrés Gómez · 10:30</span>
        <span className="text-xs text-text-secondary">{pinned ? "Fijada: no se mueve al reacomodar" : "Se puede mover al reacomodar"}</span>
      </div>
      <Toggle aria-label="Fijar la cita" pressed={pinned} onPressedChange={setPinned} size="sm">
        <Pin className={pinned ? "fill-current" : undefined} />
      </Toggle>
    </div>
  );
}

function ShowPrice() {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-sm tabular-nums text-text-primary">{visible ? "$ 45.000" : "$ ••••••"}</span>
      <Toggle variant="outline" size="sm" aria-label="Ver precios" pressed={visible} onPressedChange={setVisible}>
        {visible ? <EyeOff /> : <Eye />}
        {visible ? "Ocultar" : "Ver precios"}
      </Toggle>
    </div>
  );
}

export const toggleEntry = defineEntry({
  id: "toggle",
  name: "Toggle",
  group: "ui",
  description:
    "Botón de dos estados que se ve activo o inactivo en el acto: fijar una cita, avisar, mostrar u ocultar. Comparte alturas con Button (28, 32 y 36px) para convivir en la misma barra. Para varias opciones relacionadas, usa ToggleGroup.",
  importPath: 'import { Toggle } from "@/components/ui/toggle"',
  sourcePath: "src/components/ui/toggle.tsx",
  status: "stable",
  tags: ["radix", "cva"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", options: VARIANTS, default: "default" },
      size: { type: "select", options: SIZES, default: "default" },
      pressed: { type: "boolean", label: "Activado", default: true },
      disabled: { type: "boolean", default: false },
      label: { type: "text", label: "Texto (vacío = solo icono)", default: "Fijar" },
    },
    render: ({ variant, size, pressed, disabled, label }) => (
      <Toggle variant={variant as Variant} size={size as Size} pressed={pressed} disabled={disabled} aria-label="Fijar la cita">
        <Pin />
        {label || null}
      </Toggle>
    ),
    code: ({ variant, size, pressed, disabled, label }) => {
      const attrs = [
        variant !== "default" ? `variant="${variant}"` : "",
        size !== "default" ? `size="${size}"` : "",
        `pressed={${pressed}}`,
        "onPressedChange={setPressed}",
        disabled ? "disabled" : "",
        'aria-label="Fijar la cita"',
      ]
        .filter(Boolean)
        .join(" ");
      return `<Toggle ${attrs}>\n  <Pin />${label ? `\n  ${label}` : ""}\n</Toggle>`;
    },
  }),
  examples: [
    {
      id: "formatting",
      title: "Varios iconos",
      description: "Tres toggles independientes sobre una cita; cada uno guarda su propio estado.",
      code: `<Toggle aria-label="Fijar la cita"><Pin /></Toggle>
<Toggle aria-label="Avisar al cliente"><Bell /></Toggle>
<Toggle aria-label="Cliente frecuente"><Star /></Toggle>`,
      render: () => (
        <div className="flex items-center gap-1 rounded-lg border border-border/60 bg-surface p-1">
          <Toggle aria-label="Fijar la cita" defaultPressed>
            <Pin />
          </Toggle>
          <Toggle aria-label="Avisar al cliente">
            <Bell />
          </Toggle>
          <Toggle aria-label="Cliente frecuente">
            <Star />
          </Toggle>
        </div>
      ),
    },
    {
      id: "controlled",
      title: "Controlado: fijar una cita",
      description: "`pressed` y `onPressedChange` dejan el estado en el padre, que aquí cambia la línea de ayuda de la tarjeta.",
      code: `const [pinned, setPinned] = React.useState(false);

<Toggle aria-label="Fijar la cita" size="sm" pressed={pinned} onPressedChange={setPinned}>
  <Pin className={pinned ? "fill-current" : undefined} />
</Toggle>`,
      render: () => <PinnedAppointment />,
    },
    {
      id: "outline-with-text",
      title: "Outline con texto",
      description: "La variante `outline` se lee como botón; conviene cuando el toggle va solo y no dentro de una barra.",
      code: `<Toggle variant="outline" size="sm" aria-label="Ver precios" pressed={visible} onPressedChange={setVisible}>
  {visible ? <EyeOff /> : <Eye />}
  {visible ? "Ocultar" : "Ver precios"}
</Toggle>`,
      render: () => <ShowPrice />,
    },
    {
      id: "sizes",
      title: "Tamaños",
      code: `<Toggle size="sm" aria-label="Fijar la cita"><Pin /></Toggle>
<Toggle aria-label="Fijar la cita"><Pin /></Toggle>
<Toggle size="lg" aria-label="Fijar la cita"><Pin /></Toggle>`,
      render: () => (
        <div className="flex items-center gap-3">
          {SIZES.map((size) => (
            <Toggle key={size} size={size} variant="outline" aria-label={`Fijar la cita (${size})`} defaultPressed>
              <Pin />
            </Toggle>
          ))}
        </div>
      ),
    },
  ],
  props: [
    { name: "variant", type: '"default" | "outline"', default: '"default"', description: "Sin borde (para barras) o con borde (para ir solo)." },
    { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "28, 32 o 36px de alto, igual que Button." },
    { name: "pressed / defaultPressed", type: "boolean", description: "Estado controlado o inicial." },
    { name: "onPressedChange", type: "(pressed: boolean) => void", description: "Se dispara al conmutar." },
    { name: "disabled", type: "boolean", default: "false", description: "Sin eventos y con opacidad al 50%." },
    { name: "...props", type: "React.ComponentProps<TogglePrimitive.Root>", description: "Radix expone `aria-pressed` y `data-state=\"on\" | \"off\"`." },
  ],
  choose: {
    when: ["Un botón que se queda activo en una barra: fijar, destacar."],
    instead: [
      { need: "Es un ajuste o un sí o no de formulario", use: "switch" },
      { need: "Son varios botones relacionados", use: "toggle-group" },
      { need: "Abre un menú o navega", use: "button" },
    ],
  },
  guidelines: {
    do: [
      "Etiqueta siempre con `aria-label` cuando solo lleva icono.",
      "Que el estado activo cambie algo visible al instante; si requiere guardar, usa Checkbox.",
      "Mantén la misma variante en toda la barra.",
    ],
    dont: [
      "No cambies el icono y el color a la vez sin motivo; el fondo tintado ya marca el estado.",
    ],
  },
  related: ["toggle-group", "switch", "button", "segmented-control"],
  visual: toggleVisual,
});
