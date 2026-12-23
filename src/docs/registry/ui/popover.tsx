import * as React from "react";
import { Settings2 } from "@/icons/glyphs/Settings2";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { defineEntry, definePlayground } from "../types";
import { popoverVisual } from "./visuals/overlayVisuals";

const SIDES = ["top", "right", "bottom", "left"] as const;
const ALIGNS = ["start", "center", "end"] as const;

function ServicePopover() {
  const [duration, setDuration] = React.useState("45");
  const [price, setPrice] = React.useState("45.000");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Settings2 /> Duración y precio
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 gap-3">
        <PopoverHeader>
          <PopoverTitle>Corte + barba</PopoverTitle>
          <PopoverDescription>Cambia lo que dura y lo que cuesta.</PopoverDescription>
        </PopoverHeader>
        <div className="grid grid-cols-[64px_1fr] items-center gap-2">
          <Label htmlFor="pop-duration">Minutos</Label>
          <Input id="pop-duration" className="h-8" value={duration} onChange={(event) => setDuration(event.target.value)} />
          <Label htmlFor="pop-price">Precio</Label>
          <Input id="pop-price" className="h-8" value={price} onChange={(event) => setPrice(event.target.value)} />
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ControlledPopover() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline">Archivar servicio</Button>
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverHeader>
            <PopoverTitle>Archivar servicio</PopoverTitle>
            <PopoverDescription>Deja de salir en la reserva. Las citas hechas no cambian.</PopoverDescription>
          </PopoverHeader>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Archivar
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <span className="text-xs text-text-secondary">{open ? "Abierto" : "Cerrado"}</span>
    </div>
  );
}

function DetailPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="link">$ 52.000</Button>
      </PopoverTrigger>
      <PopoverContent side="right" align="start" className="w-56">
        <PopoverHeader>
          <PopoverTitle>Cómo sale el cobro</PopoverTitle>
        </PopoverHeader>
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-sm tabular-nums">
          <dt className="text-text-secondary">Corte + barba</dt>
          <dd>$ 45.000</dd>
          <dt className="text-text-secondary">Propina</dt>
          <dd>$ 7.000</dd>
        </dl>
      </PopoverContent>
    </Popover>
  );
}

export const popoverEntry = defineEntry({
  id: "popover",
  name: "Popover",
  group: "ui",
  description:
    "Panel flotante anclado a un disparador, con entrada suave (fade + zoom + deslizamiento según el lado) y salida rápida. Úsalo para filtros, selectores y microformularios que no justifican un diálogo.",
  importPath: 'import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle, PopoverDescription, PopoverAnchor } from "@/components/ui/popover"',
  sourcePath: "src/components/ui/popover.tsx",
  status: "stable",
  tags: ["radix", "overlay"],
  playground: definePlayground({
    controls: {
      side: { type: "select", options: SIDES, default: "bottom" },
      align: { type: "select", options: ALIGNS, default: "center" },
      sideOffset: { type: "number", default: 4, min: 0, max: 24, step: 2 },
    },
    layout: "center",
    render: ({ side, align, sideOffset }) => (
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">Abrir popover</Button>
        </PopoverTrigger>
        <PopoverContent side={side as (typeof SIDES)[number]} align={align as (typeof ALIGNS)[number]} sideOffset={sideOffset}>
          <PopoverHeader>
            <PopoverTitle>Título del panel</PopoverTitle>
            <PopoverDescription>
              Sale por <code>{side}</code>, alineado a <code>{align}</code>.
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    ),
    code: ({ side, align, sideOffset }) => {
      const attrs = [side !== "bottom" ? `side="${side}"` : "", align !== "center" ? `align="${align}"` : "", sideOffset !== 4 ? `sideOffset={${sideOffset}}` : ""]
        .filter(Boolean)
        .join(" ");
      return `<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Abrir popover</Button>
  </PopoverTrigger>
  <PopoverContent${attrs ? ` ${attrs}` : ""}>
    <PopoverHeader>
      <PopoverTitle>Título del panel</PopoverTitle>
      <PopoverDescription>Sale por ${side}, alineado a ${align}.</PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>`;
    },
  }),
  examples: [
    {
      id: "form",
      title: "Microformulario",
      description: "Encabezado más un par de campos; el ancho se ajusta con `className`.",
      code: `<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline"><Settings2 /> Duración y precio</Button>
  </PopoverTrigger>
  <PopoverContent className="w-64 gap-3">
    <PopoverHeader>
      <PopoverTitle>Corte + barba</PopoverTitle>
      <PopoverDescription>Cambia lo que dura y lo que cuesta.</PopoverDescription>
    </PopoverHeader>
    <div className="grid grid-cols-[64px_1fr] items-center gap-2">
      <Label htmlFor="duration">Minutos</Label>
      <Input id="duration" className="h-8" value={duration} onChange={(e) => setDuration(e.target.value)} />
      <Label htmlFor="price">Precio</Label>
      <Input id="price" className="h-8" value={price} onChange={(e) => setPrice(e.target.value)} />
    </div>
  </PopoverContent>
</Popover>`,
      render: () => <ServicePopover />,
    },
    {
      id: "controlled",
      title: "Controlado",
      description: "Con `open` y `onOpenChange` los botones internos pueden cerrarlo.",
      code: `const [open, setOpen] = React.useState(false);

<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger asChild><Button variant="outline">Archivar servicio</Button></PopoverTrigger>
  <PopoverContent align="start">
    <PopoverHeader>
      <PopoverTitle>Archivar servicio</PopoverTitle>
      <PopoverDescription>Deja de salir en la reserva. Las citas hechas no cambian.</PopoverDescription>
    </PopoverHeader>
    <div className="flex justify-end gap-2">
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
      <Button size="sm" onClick={() => setOpen(false)}>Archivar</Button>
    </div>
  </PopoverContent>
</Popover>`,
      render: () => <ControlledPopover />,
    },
    {
      id: "detail",
      title: "El detalle de una cifra",
      description: "Se abre al tocar, así que sirve en el celular; un tooltip no. Con `side=\"right\"` no tapa la fila de abajo.",
      code: `<Popover>
  <PopoverTrigger asChild><Button variant="link">$ 52.000</Button></PopoverTrigger>
  <PopoverContent side="right" align="start" className="w-56">
    <PopoverHeader><PopoverTitle>Cómo sale el cobro</PopoverTitle></PopoverHeader>
    <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-sm tabular-nums">
      <dt>Corte + barba</dt><dd>$ 45.000</dd>
      <dt>Propina</dt><dd>$ 7.000</dd>
    </dl>
  </PopoverContent>
</Popover>`,
      render: () => <DetailPopover />,
    },
  ],
  props: [
    { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "Lado del disparador por el que sale; también decide la dirección del deslizamiento." },
    { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Alineación respecto al disparador." },
    { name: "sideOffset", type: "number", default: "4", description: "Separación en px respecto al disparador." },
    { name: "collisionPadding", type: "number", default: "16", description: "Margen mínimo con los bordes del viewport antes de recolocarse." },
    { name: "container", type: "HTMLElement", description: "Nodo donde se monta el portal (por defecto, body)." },
    { name: "liquid", type: "boolean", default: "false", description: "Reservado a los paneles del header del shell: sustituye el zoom por un clip-path circular desde `--reveal-x`/`--reveal-y`." },
    { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Estado controlado, en `Popover`." },
    { name: "Popover.anchored", type: "boolean", default: "false", description: "Bajo 1024 px se queda como globo en vez de abrirse como hoja. Solo para una pista de una línea." },
    { name: "sheetTitle", type: "string", description: "El título de la hoja bajo 1024 px. Sin él usa el `PopoverTitle` de dentro o el nombre del botón que lo abre." },
    { name: "sheetClassName", type: "string", description: "Clases de la hoja bajo 1024 px, para un globo con otra superficie, como los de la barra de acciones." },
  ],
  choose: {
    when: ["Una tarea pequeña pegada al botón que la abre: un filtro, un ajuste."],
    instead: [
      { need: "Es una lista de acciones", use: "dropdown-menu" },
      { need: "Solo informa en una línea", use: "tooltip" },
      { need: "Es larga o necesita scroll", use: "drawer-shell" },
      { need: "Se elige un valor de una lista", use: "single-select" },
    ],
    pitfalls: ["Bajo 1024 px es una hoja con título y cierre. Con `anchored` sigue junto a su botón: solo para una pista de una línea."],
  },
  guidelines: {
    do: ["Usa `asChild` en el disparador para que el botón conserve su semántica.", "Mantén el contenido a una tarea: un filtro, un ajuste, una confirmación ligera.", "Cierra desde dentro con estado controlado cuando hay acciones."],
    dont: ["No actives `liquid` fuera del header del shell."],
  },
  related: ["tooltip", "dialog", "sheet", "hover-card", "dropdown-menu"],
  visual: popoverVisual,
});
