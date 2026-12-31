import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Users } from "@/icons/glyphs/Users";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { IconTile } from "@/components/utility/IconTile";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { listItemVisual } from "./visuals/listVisuals";

const SIZES = ["default", "sm"] as const;
type Size = (typeof SIZES)[number];

const SERVICES = [
  { id: "corte", title: "Corte clásico", description: "30 min", price: "$35.000", tone: "primary" },
  { id: "barba", title: "Arreglo de barba", description: "30 min", price: "$25.000", tone: "positive" },
  { id: "combo", title: "Corte y barba", description: "60 min", price: "$45.000", tone: "info" },
] as const;

function ServicesList() {
  const [selected, setSelected] = React.useState("corte");
  return (
    <ListItemGroup className="w-full max-w-md">
      {SERVICES.map((service) => (
        <ListItem
          key={service.id}
          leading={<IconTile icon={<Scissors />} tone={service.tone} />}
          title={service.title}
          description={service.description}
          meta={service.price}
          selected={selected === service.id}
          onClick={() => setSelected(service.id)}
        />
      ))}
    </ListItemGroup>
  );
}

const APPOINTMENTS = [
  { id: "ag", name: "Andrés Gómez", time: "10:30 a. m.", status: "active", label: "Confirmada" },
  { id: "sp", name: "Santiago Pérez", time: "11:15 a. m.", status: "pending", label: "Sin confirmar" },
  { id: "mr", name: "Mateo Rojas", time: "12:00 p. m.", status: "completed", label: "Cobrada" },
] as const;

export const listItemEntry = defineEntry({
  id: "list-item",
  name: "ListItem",
  group: "data-display",
  description:
    "Fila de lista con `leading` (avatar, icono o IconTile), título, descripción, `meta` a la derecha y acciones. Con `href` u `onClick` la fila entera se vuelve clicable sin anidar controles: las acciones quedan fuera del área del enlace. `ListItemGroup` apila las filas con espacio entre ellas; cada una lleva su propio borde y radio.",
  importPath: 'import { ListItem, ListItemGroup } from "@/components/data-display/ListItem"',
  sourcePath: "src/components/data-display/ListItem.tsx",
  status: "stable",
  tags: ["list", "a11y"],
  playground: definePlayground({
    controls: {
      size: { type: "select", options: SIZES, default: "default" },
      title: { type: "text", default: "Corte clásico" },
      description: { type: "text", default: "30 min" },
      meta: { type: "text", default: "$35.000" },
      withLeading: { type: "boolean", label: "Con leading", default: true },
      clickable: { type: "boolean", label: "Clicable", default: true },
      selected: { type: "boolean", label: "Seleccionado", default: false },
    },
    layout: "stretch",
    render: ({ size, title, description, meta, withLeading, clickable, selected }) => (
      <ListItemGroup className="max-w-md">
        <ListItem
          size={size as Size}
          leading={withLeading ? <IconTile icon={<Scissors />} size={size === "sm" ? "sm" : "md"} /> : undefined}
          title={title}
          description={description || undefined}
          meta={meta || undefined}
          onClick={clickable ? () => {} : undefined}
          selected={selected}
        />
      </ListItemGroup>
    ),
    code: ({ size, title, description, meta, withLeading, clickable, selected }) => {
      const attrs = [
        size !== "default" ? `size="${size}"` : "",
        withLeading ? "leading={<IconTile icon={<Scissors />} />}" : "",
        `title="${title}"`,
        description ? `description="${description}"` : "",
        meta ? `meta="${meta}"` : "",
        clickable ? "onClick={() => select(service)}" : "",
        selected ? "selected" : "",
      ].filter(Boolean);
      return `<ListItemGroup>
  <ListItem
    ${attrs.join("\n    ")}
  />
</ListItemGroup>`;
    },
  }),
  examples: [
    {
      id: "plans",
      title: "Elegir de una lista",
      description: "Filas clicables con `onClick` y `selected`: la fila activa recibe un tinte primario y una barra a la izquierda.",
      layout: "stretch",
      code: `<ListItemGroup>
  {services.map((service) => (
    <ListItem
      key={service.id}
      leading={<IconTile icon={<Scissors />} tone={service.tone} />}
      title={service.title}
      description={service.description}
      meta={service.price}
      selected={selected === service.id}
      onClick={() => setSelected(service.id)}
    />
  ))}
</ListItemGroup>`,
      render: () => <ServicesList />,
    },
    {
      id: "actions",
      title: "Con acciones y estado",
      description: "Los botones de `actions` se renderizan fuera del enlace estirado: la fila navega y los iconos actúan cada uno por su lado. El estado va en `badge`: en el teléfono baja a la línea del detalle.",
      layout: "stretch",
      code: `<ListItem
  href="#/clientes/andres-gomez"
  leading={<Avatar><AvatarFallback>AG</AvatarFallback></Avatar>}
  title="Andrés Gómez"
  description="10:30 a. m."
  badge={<StatusBadge status="active" label="Confirmada" />}
  actions={
    <>
      <Button variant="ghost" size="icon-xs" aria-label="Editar"><Pencil /></Button>
      <Button variant="ghost" size="icon-xs" aria-label="Más opciones"><EllipsisVertical /></Button>
    </>
  }
/>`,
      render: () => (
        <ListItemGroup className="w-full max-w-md">
          {APPOINTMENTS.map((appointment) => (
            <ListItem
              key={appointment.id}
              href="#/components/list-item"
              leading={
                <Avatar>
                  <AvatarFallback>{appointment.id.toUpperCase()}</AvatarFallback>
                </Avatar>
              }
              title={appointment.name}
              description={appointment.time}
              badge={<StatusBadge status={appointment.status} label={appointment.label} />}
              actions={
                <>
                  <Button variant="ghost" size="icon-xs" aria-label={`Editar a ${appointment.name}`}>
                    <Pencil />
                  </Button>
                  <Button variant="ghost" size="icon-xs" aria-label={`Más opciones de ${appointment.name}`}>
                    <EllipsisVertical />
                  </Button>
                </>
              }
            />
          ))}
        </ListItemGroup>
      ),
    },
    {
      id: "static",
      title: "Estática, sin grupo",
      description: "Sin `href` ni `onClick` la fila no tiene hover ni foco. Fuera de `ListItemGroup` no lleva `role=\"listitem\"`, así puede vivir dentro de una tarjeta.",
      layout: "stretch",
      code: `<ListItem
  leading={<IconTile icon={<Users />} tone="neutral" />}
  title="Equipo del Centro"
  description="8 barberos"
  meta="Hoy"
/>`,
      render: () => (
        <div className="w-full max-w-md rounded-xl border border-border/60 bg-surface shadow-card">
          <ListItem leading={<IconTile icon={<Users />} tone="neutral" />} title="Equipo del Centro" description="8 barberos" meta="Hoy" />
        </div>
      ),
    },
    {
      id: "compact",
      title: "Tamaño sm con chevron",
      description: "Filas de 40px para menús y paneles laterales; un ChevronRight en `actions` indica navegación.",
      layout: "stretch",
      code: `<ListItem size="sm" href="…" title="Sus citas" meta="12" actions={<ChevronRight className="size-4 text-text-muted" />} />`,
      render: () => (
        <ListItemGroup className="w-72">
          {[
            ["Sus citas", "12"],
            ["Sus notas", "3"],
            ["Sus paquetes", "2"],
          ].map(([label, count]) => (
            <ListItem key={label} size="sm" href="#/components/list-item" title={label} meta={count} actions={<ChevronRight className="size-4 text-text-muted" />} />
          ))}
        </ListItemGroup>
      ),
    },
    {
      id: "inside-shell",
      title: "Como cuerpo de un marco",
      description:
        "En la vista de lista de una tabla las filas ocupan todo el ancho. El marco se descarga: sin fondo ni borde bajo la cabecera. Cada fila conserva su borde, que la separa de la siguiente. El grupo no pone padding lateral, así las tarjetas llegan de lado a lado.",
      layout: "stretch",
      code: `<TableShell title="Metas" surface="header">
  <ListItemGroup className="py-2">
    <ListItem title="Meta de diciembre" description="Ventas · 3 barberos" meta="68 %" onClick={…} />
    <ListItem title="Clientes nuevos" description="Mes · 10 por semana" meta="30 %" onClick={…} />
  </ListItemGroup>
</TableShell>`,
      render: () => (
        <div className="w-full">
          <div className="border-b border-border/60 bg-surface p-card">
            <p className="text-base font-semibold text-text-primary">Metas</p>
          </div>
          <ListItemGroup className="py-2">
            {[
              ["Meta de diciembre", "Ventas · 3 barberos", "68 %"],
              ["Clientes nuevos", "Mes · 10 por semana", "30 %"],
              ["Citas del mes", "Mes · Sucursal Centro", "53 %"],
            ].map(([title, description, meta]) => (
              <ListItem key={title} title={title} description={description} meta={meta} onClick={() => undefined} />
            ))}
          </ListItemGroup>
        </div>
      ),
    },
  ],
  props: [
    { name: "leading", type: "React.ReactNode", description: "Avatar, icono o IconTile a la izquierda, con 12px hasta el texto." },
    { name: "title", type: "React.ReactNode", description: "Una línea que se corta con «…»; hasta dos por debajo de 1024 px." },
    { name: "description", type: "React.ReactNode", description: "Línea secundaria, 4px bajo el título." },
    { name: "meta", type: "React.ReactNode", description: "Un dato corto a la derecha, como la cifra o la hora, con dígitos tabulares. El estado va en `badge`." },
    { name: "badge", type: "React.ReactNode", description: "El estado de la fila. En escritorio va antes de `meta`; por debajo de 1024 px baja a la línea del detalle, para que el nombre se lea entero." },
    { name: "footer", type: "React.ReactNode", description: "Un dato corto al pie de la tarjeta, frente al estado: la sucursal o la ocupación. Solo sale en el teléfono y con `records`." },
    { name: "actions", type: "React.ReactNode", description: "Botones a la derecha. Quedan fuera del área clicable." },
    { name: "href", type: "string", description: "Convierte la fila en un `<a>` estirado." },
    { name: "onClick", type: "React.MouseEventHandler", description: "Convierte la fila en un `<button>` (o se añade al `<a>` si hay `href`)." },
    { name: "selected", type: "boolean", default: "false", description: "Tinte primario y barra a la izquierda; `aria-pressed` / `aria-current` en el control." },
    { name: "size", type: '"sm" | "default"', default: '"default"', description: "Alto de ~40px o ~56px." },
    { name: "ListItemGroup.records", type: "boolean", default: "false", description: "Por debajo de 1024 px, una tarjeta por fila con el estado al pie. Para lo que se abre, como un cliente o una cuenta; no para opciones ni menús." },
    { name: "ListItemGroup.plain", type: "boolean", default: "false", description: "En escritorio, filas sin borde, para una lista dentro de una tarjeta o un panel. Por debajo de 1024 px no cambia nada." },
    { name: "ListItemGroup", type: 'React.HTMLAttributes<"div">', description: "Contenedor con `role=\"list\"` que apila las filas con espacio entre ellas (cada fila trae su propio borde y radio `xl`). No pone padding lateral: las tarjetas llegan hasta donde llegue su contenedor." },
  ],
  choose: {
    when: ["Una lista corta de registros con avatar o icono, dos líneas y poco más."],
    instead: [
      { need: "Hay más de tres datos por fila", use: "data-list-block" },
      { need: "La fila se elige", use: "selectable-row" },
      { need: "Es un ajuste con su control", use: "settings" },
      { need: "Lleva a otra pantalla o panel", use: "nav-row" },
    ],
  },
  guidelines: {
    do: ["Elige una convención de `leading` por lista: todos avatares o todos IconTile.", "Usa `meta` para un dato corto, `badge` para el estado y `actions` para dos iconos como máximo.", "Da a los botones de `actions` un `aria-label` que incluya el nombre de la fila."],
    dont: ["No uses `records` en un menú, un selector o unos ajustes: juntos en un bloque se comparan mejor.", "No pongas una insignia en `meta` ni en `actions`: en el teléfono no baja y aprieta el nombre.", "No metas un enlace dentro de `title` si la fila ya es clicable.", "No combines `selected` con `href` salvo para marcar la ruta actual."],
  },
  related: ["icon-tile", "avatar", "status-badge", "table-shell"],
  visual: listItemVisual,
});
