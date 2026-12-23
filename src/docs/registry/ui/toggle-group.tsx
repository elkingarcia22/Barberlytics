import * as React from "react";
import { Bell } from "@/icons/glyphs/Bell";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { Clock } from "@/icons/glyphs/Clock";
import { KanbanSquare } from "@/icons/glyphs/KanbanSquare";
import { List } from "@/icons/glyphs/List";
import { Table2 } from "@/icons/glyphs/Table2";
import { Pin } from "@/icons/glyphs/Pin";
import { Star } from "@/icons/glyphs/Star";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { defineEntry, definePlayground } from "../types";
import { toggleGroupVisual } from "./visuals/selectionVisuals";

const VARIANTS = ["default", "outline", "segmented"] as const;
type Variant = (typeof VARIANTS)[number];
const SIZES = ["sm", "default", "lg"] as const;
type Size = (typeof SIZES)[number];

const VIEWS = [
  { value: "day", label: "Día", icon: Clock },
  { value: "week", label: "Semana", icon: KanbanSquare },
  { value: "month", label: "Mes", icon: CalendarDays },
] as const;

const EXTRAS = [
  { value: "lavado", label: "Lavado" },
  { value: "toalla", label: "Toalla" },
  { value: "cejas", label: "Cejas" },
] as const;

function ViewSwitcher() {
  const [view, setView] = React.useState("day");
  const current = VIEWS.find((item) => item.value === view);
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        value={view}
        onValueChange={(value) => {
          if (value) setView(value);
        }}
        aria-label="Vista de la agenda"
      >
        {VIEWS.map(({ value, label, icon: Icon }) => (
          <ToggleGroupItem key={value} value={value} aria-label={label}>
            <Icon />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="text-xs text-text-muted">Viendo: {current?.label}</span>
    </div>
  );
}

function ExtrasPicker() {
  const [extras, setExtras] = React.useState<string[]>(["lavado"]);
  return (
    <div className="flex items-center gap-3">
      <ToggleGroup type="multiple" value={extras} onValueChange={setExtras} aria-label="Extras del corte">
        {EXTRAS.map(({ value, label }) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="text-xs text-text-muted">{extras.length ? extras.join(" + ") : "sin extras"}</span>
    </div>
  );
}

const DAYS = ["L", "M", "X", "J", "V", "S", "D"] as const;

const MILESTONES = ["3 meses", "6 meses", "Un año", "Dos años"] as const;

function Milestones() {
  const [chosen, setChosen] = React.useState<string[]>(["3 meses", "Un año"]);
  return (
    <ToggleGroup type="multiple" variant="segmented" size="sm" value={chosen} onValueChange={setChosen} aria-label="Hitos que se celebran" className="flex-wrap">
      {MILESTONES.map((milestone) => (
        <ToggleGroupItem key={milestone} value={milestone}>
          {milestone}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function WorkingDays() {
  const [days, setDays] = React.useState<string[]>(["L", "M", "X", "J", "V"]);
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-xs font-medium text-text-secondary">Días laborables del turno</span>
      <ToggleGroup type="multiple" variant="outline" size="sm" value={days} onValueChange={setDays} aria-label="Días laborables">
        {DAYS.map((day) => (
          <ToggleGroupItem key={day} value={day} aria-label={day} className="w-8 px-0">
            {day}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

export const toggleGroupEntry = defineEntry({
  id: "toggle-group",
  name: "ToggleGroup",
  group: "ui",
  description:
    "Conjunto de Toggle pegados que comparten variante y tamaño por contexto. En modo `single` funciona como selector exclusivo (vista tabla o tablero); en `multiple`, como barra de opciones combinables (lavado + cejas).",
  importPath: 'import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"',
  sourcePath: "src/components/ui/toggle-group.tsx",
  status: "stable",
  tags: ["radix", "cva", "context"],
  playground: definePlayground({
    controls: {
      type: { type: "select", label: "Tipo", options: ["single", "multiple"], default: "single" },
      variant: { type: "select", options: VARIANTS, default: "outline" },
      size: { type: "select", options: SIZES, default: "default" },
      withLabels: { type: "boolean", label: "Con texto", default: false },
      disabled: { type: "boolean", default: false },
    },
    render: ({ type, variant, size, withLabels, disabled }) =>
      type === "single" ? (
        <ToggleGroup type="single" defaultValue="list" variant={variant as Variant} size={size as Size} disabled={disabled} aria-label="Vista de las citas">
          <ToggleGroupItem value="list" aria-label="Lista">
            <List />
            {withLabels && "Lista"}
          </ToggleGroupItem>
          <ToggleGroupItem value="board" aria-label="Tablero">
            <KanbanSquare />
            {withLabels && "Tablero"}
          </ToggleGroupItem>
          <ToggleGroupItem value="table" aria-label="Tabla">
            <Table2 />
            {withLabels && "Tabla"}
          </ToggleGroupItem>
        </ToggleGroup>
      ) : (
        <ToggleGroup type="multiple" defaultValue={["pin"]} variant={variant as Variant} size={size as Size} disabled={disabled} aria-label="Marcas de la cita">
          <ToggleGroupItem value="pin" aria-label="Fijar">
            <Pin />
            {withLabels && "Fijar"}
          </ToggleGroupItem>
          <ToggleGroupItem value="notify" aria-label="Avisar">
            <Bell />
            {withLabels && "Avisar"}
          </ToggleGroupItem>
          <ToggleGroupItem value="frequent" aria-label="Frecuente">
            <Star />
            {withLabels && "Frecuente"}
          </ToggleGroupItem>
        </ToggleGroup>
      ),
    code: ({ type, variant, size, withLabels, disabled }) => {
      const attrs = [
        `type="${type}"`,
        type === "single" ? 'defaultValue="list"' : 'defaultValue={["pin"]}',
        variant !== "default" ? `variant="${variant}"` : "",
        size !== "default" ? `size="${size}"` : "",
        disabled ? "disabled" : "",
      ]
        .filter(Boolean)
        .join(" ");
      const items =
        type === "single"
          ? [
              ["list", "List", "Lista"],
              ["board", "KanbanSquare", "Tablero"],
              ["table", "Table2", "Tabla"],
            ]
          : [
              ["pin", "Pin", "Fijar"],
              ["notify", "Bell", "Avisar"],
              ["frequent", "Star", "Frecuente"],
            ];
      const body = items
        .map(([value, icon, label]) => `  <ToggleGroupItem value="${value}" aria-label="${label}"><${icon} />${withLabels ? ` ${label}` : ""}</ToggleGroupItem>`)
        .join("\n");
      return `<ToggleGroup ${attrs}>\n${body}\n</ToggleGroup>`;
    },
  }),
  examples: [
    {
      id: "single-view",
      title: "Selector de vista (single)",
      description: "Una sola opción activa. Radix permite deseleccionar al volver a pulsar y emite `\"\"`; el ejemplo lo ignora para que siempre haya una vista.",
      code: `const [view, setView] = React.useState("day");

<ToggleGroup type="single" variant="outline" value={view} onValueChange={(v) => { if (v) setView(v); }} aria-label="Vista de la agenda">
  <ToggleGroupItem value="day" aria-label="Día"><Clock /> Día</ToggleGroupItem>
  <ToggleGroupItem value="week" aria-label="Semana"><KanbanSquare /> Semana</ToggleGroupItem>
  <ToggleGroupItem value="month" aria-label="Mes"><CalendarDays /> Mes</ToggleGroupItem>
</ToggleGroup>`,
      render: () => <ViewSwitcher />,
    },
    {
      id: "multiple-format",
      title: "Varias a la vez (multiple)",
      description: "Varias opciones activas a la vez; el valor es un array de strings.",
      code: `const [extras, setExtras] = React.useState<string[]>(["lavado"]);

<ToggleGroup type="multiple" value={extras} onValueChange={setExtras} aria-label="Extras del corte">
  <ToggleGroupItem value="lavado">Lavado</ToggleGroupItem>
  <ToggleGroupItem value="toalla">Toalla</ToggleGroupItem>
  <ToggleGroupItem value="cejas">Cejas</ToggleGroupItem>
</ToggleGroup>`,
      render: () => <ExtrasPicker />,
    },
    {
      id: "working-days",
      title: "Días que trabaja (sm, outline)",
      description: "Siete ítems de ancho fijo con `className=\"w-8 px-0\"`; el tamaño `sm` lo fija el grupo una sola vez.",
      code: `<ToggleGroup type="multiple" variant="outline" size="sm" value={days} onValueChange={setDays} aria-label="Días laborables">
  {["L", "M", "X", "J", "V", "S", "D"].map((day) => (
    <ToggleGroupItem key={day} value={day} aria-label={day} className="w-8 px-0">{day}</ToggleGroupItem>
  ))}
</ToggleGroup>`,
      render: () => <WorkingDays />,
    },
    {
      id: "segmented-multiple",
      title: "Varias a la vez junto a segmentados (segmented)",
      description:
        "En un formulario donde los demás campos son `SegmentedControl`, la elección múltiple usa `variant=\"segmented\"`: la misma pista y la misma ficha elegida, con un hueco entre fichas para que dos elegidas seguidas no se fundan en un bloque.",
      code: `<ToggleGroup type="multiple" variant="segmented" size="sm" value={chosen} onValueChange={setChosen} aria-label="Hitos que se celebran" className="flex-wrap">
  {["3 meses", "6 meses", "un año", "2 años", "3 años", "5 años"].map((milestone) => (
    <ToggleGroupItem key={milestone} value={milestone}>{milestone}</ToggleGroupItem>
  ))}
</ToggleGroup>`,
      render: () => <Milestones />,
    },
    {
      id: "disabled",
      title: "Deshabilitado",
      description: "`disabled` en el grupo bloquea todos los ítems; también se puede poner en un ítem suelto.",
      code: `<ToggleGroup type="single" defaultValue="day" variant="outline" disabled>
  …
</ToggleGroup>

<ToggleGroup type="single" defaultValue="day" variant="outline">
  <ToggleGroupItem value="day">Día</ToggleGroupItem>
  <ToggleGroupItem value="week" disabled>Semana</ToggleGroupItem>
  <ToggleGroupItem value="month">Mes</ToggleGroupItem>
</ToggleGroup>`,
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <ToggleGroup type="single" defaultValue="day" variant="outline" disabled aria-label="Vista de la agenda deshabilitada">
            <ToggleGroupItem value="day">
              Día
            </ToggleGroupItem>
            <ToggleGroupItem value="week">
              Semana
            </ToggleGroupItem>
            <ToggleGroupItem value="month">
              Mes
            </ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup type="single" defaultValue="day" variant="outline" aria-label="Vista de la agenda con una opción deshabilitada">
            <ToggleGroupItem value="day">
              Día
            </ToggleGroupItem>
            <ToggleGroupItem value="week" disabled>
              Semana
            </ToggleGroupItem>
            <ToggleGroupItem value="month">
              Mes
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      ),
    },
  ],
  props: [
    { name: "type", type: '"single" | "multiple"', description: "Obligatorio. `single` guarda un string; `multiple`, un array." },
    { name: "value / defaultValue", type: "string | string[]", description: "Estado controlado o inicial, según `type`." },
    { name: "onValueChange", type: "(value: string | string[]) => void", description: "En `single`, al deseleccionar llega `\"\"`." },
    { name: "variant", type: '"default" | "outline" | "segmented"', default: '"default"', description: "Se propaga a todos los ítems por contexto. `segmented` pinta la pista y la ficha del `SegmentedControl` sólido, con las fichas separadas." },
    { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "Se propaga a todos los ítems por contexto." },
    { name: "disabled", type: "boolean", default: "false", description: "Deshabilita el grupo completo." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Solo afecta a la navegación con flechas; el layout sigue siendo en fila." },
    { name: "ToggleGroupItem.value", type: "string", description: "Obligatorio. Identificador del ítem." },
  ],
  choose: {
    when: ["Varias opciones cortas que se pueden activar a la vez, en una barra."],
    instead: [
      { need: "Solo se elige una", use: "segmented-control" },
      { need: "Cambia de página", use: "thema-tabs" },
      { need: "Hay más de 6", use: "multi-select" },
    ],
    pitfalls: ["En modo `single`, tocar el activo lo apaga y llega `\"\"`: fíltralo si siempre debe haber uno."],
  },
  guidelines: {
    do: [
      "Usa `single` para vistas o alineaciones (exclusivas) y `multiple` para atributos combinables.",
      "Pon `aria-label` en el grupo y en cada ítem que solo lleve icono.",
      "En el teléfono, deja a la vista todas las opciones: los días de la semana, con una a tres letras, caben en una fila.",
      "Fija `variant` y `size` en el grupo, no ítem por ítem.",
      "Si va junto a `SegmentedControl` (un formulario de reglas, una configuración), usa `variant=\"segmented\"` para que la elección múltiple se lea de la misma familia.",
    ],
  },
  related: ["toggle", "segmented-control", "tabs", "button-group"],
  visual: toggleGroupVisual,
});
