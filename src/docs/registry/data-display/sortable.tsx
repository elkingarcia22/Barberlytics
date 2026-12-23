import * as React from "react";
import { Sortable, SortableItem, type SortableOrientation } from "@/components/data-display/Sortable";
import { defineEntry, definePlayground } from "../types";
import { sortableRecipe } from "../recipes/listRecipes";
import { sortableVisual } from "./visuals/listVisuals";

interface Service {
  id: string;
  label: string;
}

const SERVICES: Service[] = [
  { id: "corte", label: "Corte clásico" },
  { id: "barba", label: "Arreglo de barba" },
  { id: "combo", label: "Corte y barba" },
  { id: "cejas", label: "Perfilado de cejas" },
  { id: "afeitado", label: "Afeitado clásico" },
  { id: "nino", label: "Corte niño" },
];

const TEAM_ORDER = [
  { id: "q1", label: "Mateo Vargas", type: "Sucursal Centro" },
  { id: "q2", label: "Daniela Osorio", type: "Sucursal Centro" },
  { id: "q3", label: "Camilo Restrepo", type: "Sucursal Norte" },
];

const SERVICE_STEPS = [
  { id: "lavado", label: "Lavado" },
  { id: "corte", label: "Corte" },
  { id: "barba", label: "Barba" },
  { id: "peinado", label: "Peinado" },
];

function PlaygroundDemo({ handle, orientation, count }: { handle: boolean; orientation: SortableOrientation; count: number }) {
  // `count` cambia la cantidad de servicios; el `key` en el llamador (más
  // abajo) remonta el componente para reiniciar el estado en vez de
  // sincronizarlo con un efecto.
  const [items, setItems] = React.useState(() => SERVICES.slice(0, count));

  return (
    <Sortable
      items={items}
      getId={(item) => item.id}
      onReorder={setItems}
      handle={handle}
      orientation={orientation}
      renderItem={(item) => <span className="text-sm text-text-primary">{item.label}</span>}
      className={orientation === "horizontal" ? "w-full" : "w-full max-w-sm"}
    />
  );
}

function ServiceOrder() {
  const [items, setItems] = React.useState(SERVICES);
  return (
    <Sortable
      items={items}
      getId={(item) => item.id}
      onReorder={setItems}
      renderItem={(item) => <span className="text-sm text-text-primary">{item.label}</span>}
      className="w-full max-w-sm"
    />
  );
}

function TeamOrder() {
  const [items, setItems] = React.useState(TEAM_ORDER);
  return (
    <Sortable
      items={items}
      getId={(item) => item.id}
      onReorder={setItems}
      handle={false}
      renderItem={(item) => (
        <div className="flex flex-1 flex-col">
          <span className="text-sm font-medium text-text-primary">{item.label}</span>
          <span className="text-xs text-text-muted">{item.type}</span>
        </div>
      )}
      className="w-full max-w-md"
    />
  );
}

function ServiceSteps() {
  const [items, setItems] = React.useState(SERVICE_STEPS);
  return (
    <Sortable
      items={items}
      getId={(item) => item.id}
      onReorder={setItems}
      orientation="horizontal"
      renderItem={(item) => <span className="text-sm text-text-primary">{item.label}</span>}
    />
  );
}

function StepsCompound() {
  const [items, setItems] = React.useState([
    { id: "lavado", label: "Lavado", duration: "5 min" },
    { id: "corte", label: "Corte", duration: "25 min" },
    { id: "barba", label: "Arreglo de barba", duration: "15 min" },
  ]);

  return (
    <Sortable items={items} getId={(item) => item.id} onReorder={setItems} className="w-full max-w-sm">
      {items.map((item) => (
        <SortableItem key={item.id} id={item.id}>
          <div className="flex flex-1 items-center justify-between">
            <span className="text-sm text-text-primary">{item.label}</span>
            <span className="text-xs text-text-muted">{item.duration}</span>
          </div>
        </SortableItem>
      ))}
    </Sortable>
  );
}

export const sortableEntry = defineEntry({
  id: "sortable",
  name: "Sortable",
  group: "data-display",
  description:
    "Lista que se reordena arrastrando: el orden de los servicios en la reserva, el equipo, los pasos de un servicio. El ratón y el teclado (Espacio levanta, flechas mueve, Espacio suelta, Escape cancela) comparten el mismo motor. Cada cambio se anuncia en una región `aria-live`.",
  importPath: 'import { Sortable, SortableItem } from "@/components/data-display/Sortable"',
  sourcePath: "src/components/data-display/Sortable.tsx",
  status: "stable",
  tags: ["dnd", "keyboard", "reorder"],
  playground: definePlayground({
    controls: {
      handle: { type: "boolean", label: "Con agarre", default: true },
      orientation: { type: "select", options: ["vertical", "horizontal"], default: "vertical" },
      count: { type: "number", label: "Servicios", default: 4, min: 3, max: 6, step: 1 },
    },
    layout: "start",
    render: ({ handle, orientation, count }) => (
      <PlaygroundDemo key={count} handle={handle} orientation={orientation as SortableOrientation} count={count} />
    ),
    code: ({ handle, orientation, count }) => {
      const attrs = [!handle ? "handle={false}" : "", orientation !== "vertical" ? `orientation="${orientation}"` : ""].filter(Boolean);
      const attrsBlock = attrs.length ? `${attrs.join("\n  ")}\n  ` : "";
      return `const [items, setItems] = React.useState(services.slice(0, ${count}));

<Sortable
  items={items}
  getId={(item) => item.id}
  onReorder={setItems}
  ${attrsBlock}renderItem={(item) => <span>{item.label}</span>}
/>`;
    },
  }),
  examples: [
    {
      id: "training-plan",
      title: "Orden de los servicios",
      description: "Tab hasta el agarre, Espacio para levantar el servicio, flechas para moverlo y Espacio otra vez para soltarlo. Escape lo devuelve a su posición original.",
      layout: "start",
      frameClassName: "min-h-[280px] items-start",
      code: `const [items, setItems] = React.useState(services);

<Sortable items={items} getId={(item) => item.id} onReorder={setItems} renderItem={(item) => <span>{item.label}</span>} />`,
      render: () => <ServiceOrder />,
    },
    {
      id: "no-handle",
      title: "Sin agarre dedicado",
      description: "Con `handle={false}` la fila entera es el control de arrastre: útil cuando no hay otra acción en la fila que compita por el clic.",
      layout: "start",
      frameClassName: "min-h-[220px] items-start",
      code: `<Sortable items={items} getId={(item) => item.id} onReorder={setItems} handle={false} renderItem={(item) => (
  <div>
    <span>{item.label}</span>
    <span>{item.type}</span>
  </div>
)} />`,
      render: () => <TeamOrder />,
    },
    {
      id: "horizontal",
      title: "Orientación horizontal",
      description: "`orientation=\"horizontal\"` cambia qué flechas mueven el elemento levantado: ← y → en vez de ↑ y ↓. Sirve para los pasos de un servicio mostrados como chips.",
      layout: "start",
      frameClassName: "min-h-[120px] items-start",
      code: `<Sortable items={steps} getId={(item) => item.id} onReorder={setSteps} orientation="horizontal" renderItem={(item) => <span>{item.label}</span>} />`,
      render: () => <ServiceSteps />,
    },
    {
      id: "compound",
      title: "Composición con SortableItem",
      description: "Alternativa a `renderItem`: compón los hijos tú mismo con `SortableItem`, en el mismo orden que `items`. Sirve cuando el contenido de cada fila varía demasiado para una sola función.",
      layout: "start",
      frameClassName: "min-h-[240px] items-start",
      code: `<Sortable items={items} getId={(item) => item.id} onReorder={setItems}>
  {items.map((item) => (
    <SortableItem key={item.id} id={item.id}>
      <span>{item.label}</span>
      <span>{item.duration}</span>
    </SortableItem>
  ))}
</Sortable>`,
      render: () => <StepsCompound />,
    },
  ],
  recipes: [sortableRecipe],
  props: [
    { name: "items", type: "T[]", description: "La lista en su orden actual. `Sortable` es un componente controlado: nunca la muta." },
    { name: "getId", type: "(item: T) => string", description: "Identificador estable de cada elemento." },
    { name: "onReorder", type: "(items: T[]) => void", description: "Recibe la lista completa ya reordenada, como copia nueva." },
    { name: "getLabel", type: "(item: T) => string", description: "Texto para los anuncios («Fade movido a…»). Sin él se usa `label`, `title` o `name` del propio item." },
    { name: "renderItem", type: "(item: T, state: SortableItemState) => React.ReactNode", description: "Compone cada fila; alternativa a pasar `SortableItem` como children." },
    { name: "children", type: "React.ReactNode", description: "Composición manual con `SortableItem`, en el mismo orden que `items`." },
    { name: "handle", type: "boolean", default: "true", description: "Agarre dedicado con `GripVertical`. En `false` toda la fila arrastra." },
    { name: "orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "Define el eje de arrastre y qué flechas mueven el elemento levantado." },
    { name: "disabled", type: "boolean", default: "false", description: "Desactiva el arrastre y el teclado sin ocultar la lista." },
    { name: "SortableItemState.isDragging", type: "boolean", description: "El elemento se está arrastrando con el puntero." },
    { name: "SortableItemState.isOver", type: "boolean", description: "El puntero está encima de este elemento con algo agarrado." },
    { name: "SortableItemState.isLifted", type: "boolean", description: "Se levantó con teclado y las flechas lo mueven." },
  ],
  choose: {
    when: ["El orden importa y lo decide la persona: pasos, servicios destacados."],
    instead: [
      { need: "Además cambian de etapa", use: "kanban" },
      { need: "El orden sale de un dato", use: "data-list-block" },
    ],
    pitfalls: ["Con `onClick` en la fila, deja `handle` puesto: sin agarre, el clic y el arrastre compiten."],
  },
  guidelines: {
    do: [
      "Da siempre `getLabel`, o un campo `label`/`title`/`name` en el objeto: los anuncios `aria-live` dependen de eso.",
      "Prueba el reordenamiento completo con teclado (Espacio, flechas, Espacio, Escape) antes de dar la lista por accesible.",
    ],
    dont: [
      "No mutes `items` dentro de `onReorder`; usa la copia que ya te entrega el componente.",
      "No uses `orientation=\"horizontal\"` en columnas estrechas: las flechas izquierda/derecha compiten con el scroll de la página.",
      "No pongas dos `Sortable` con ids repetidos en la misma pantalla; la región `aria-live` es por instancia, pero los anuncios se confunden si los ids coinciden.",
    ],
  },
  related: ["kanban", "list-item", "table-shell"],
  visual: sortableVisual,
});
