import * as React from "react";
import { Header } from "@/components/layout";
import { defineEntry, definePlayground } from "../types";
import { DemoButton } from "./layoutDemo";
import { headerVisual } from "./visuals/pageVisuals";

/** Un header acotado en su propio marco claro. */
/** Con ancho mínimo: una cabecera ocupa la pantalla entera, y a media columna su título y su buscador se pisan. */
function HeaderFrame({ children }: { children: React.ReactNode }) {
  return <div className="w-full min-w-[44rem] overflow-hidden rounded-xl border border-border/60 bg-surface">{children}</div>;
}

/** La navegación de la barbería: la misma entrada marca el menú y da la cabecera. */
const navigationConfig = [
  { id: "clientes", label: "Clientes", description: "1.284 activos · 38 hoy", breadcrumbs: ["Barbería", "Clientes"] },
  { id: "calendario", label: "Calendario", description: "24 citas hoy · 3 huecos", breadcrumbs: ["Barbería", "Calendario"] },
  { id: "servicios", label: "Servicios", description: "12 en el catálogo", breadcrumbs: ["Catálogo", "Servicios"] },
  { id: "nomina", label: "Nómina", description: "Semana del 9 al 15 de diciembre", breadcrumbs: ["Dinero", "Nómina"] },
];

/** El header toma título, descripción y migas de la entrada activa de navigationConfig. */
function ConfigHeaderDemo() {
  const [activeId, setActiveId] = React.useState("clientes");
  const item = navigationConfig.find((entry) => entry.id === activeId) ?? navigationConfig[0];
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {navigationConfig.map((entry) => (
          <DemoButton key={entry.id} active={entry.id === activeId} onClick={() => setActiveId(entry.id)}>
            {entry.label}
          </DemoButton>
        ))}
      </div>
      <HeaderFrame>
        <Header title={item.label} description={item.description} breadcrumbs={item.breadcrumbs} />
      </HeaderFrame>
    </div>
  );
}

export const headerEntry = defineEntry({
  id: "header",
  name: "Header",
  group: "layout",
  description:
    "La franja superior de 80px del shell: migas, título y descripción a la izquierda; buscador y notificaciones a la derecha. El AdminShell usa su propio AppHeader con un slot para la identidad de la pantalla.",
  importPath: 'import { Header } from "@/components/layout"',
  sourcePath: "src/components/layout/Header.tsx",
  status: "stable",
  tags: ["breadcrumbs", "forwardRef"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      title: { type: "text", default: "Clientes" },
      description: { type: "text", default: "1.284 activos · 38 hoy" },
      withBreadcrumbs: { type: "boolean", label: "Con migas", default: true },
    },
    render: ({ title, description, withBreadcrumbs }) => (
      <HeaderFrame>
        <Header title={title} description={description || undefined} breadcrumbs={withBreadcrumbs ? ["Barbería", title] : []} />
      </HeaderFrame>
    ),
    code: ({ title, description, withBreadcrumbs }) => {
      const attrs = [
        `title="${title}"`,
        description ? `description="${description}"` : "",
        withBreadcrumbs ? `breadcrumbs={["Barbería", "${title}"]}` : "",
      ]
        .filter(Boolean)
        .join("\n  ");
      return `<Header\n  ${attrs}\n/>`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Título y descripción",
      description: "Sin migas, el bloque de título ocupa la altura completa. La descripción es opcional.",
      layout: "stretch",
      code: `<Header title="Servicios" description="Lo que se agenda, con su precio y su duración" />`,
      render: () => (
        <HeaderFrame>
          <Header title="Servicios" description="Lo que se agenda, con su precio y su duración" />
        </HeaderFrame>
      ),
    },
    {
      id: "breadcrumbs",
      title: "Con migas",
      description: "`breadcrumbs` es un array de textos; el último se marca como actual por Breadcrumbs.",
      layout: "stretch",
      code: `<Header title="Equipo" description="Barberos, recepción y sus permisos" breadcrumbs={["Administración", "Equipo"]} />`,
      render: () => (
        <HeaderFrame>
          <Header title="Equipo" description="Barberos, recepción y sus permisos" breadcrumbs={["Administración", "Equipo"]} />
        </HeaderFrame>
      ),
    },
    {
      id: "from-config",
      title: "Alimentado por navigationConfig",
      description: "La misma entrada que resalta la navegación da al header su título, descripción y migas: una sola fuente para toda la cabecera.",
      layout: "stretch",
      code: `const item = navigationConfig.find((entry) => entry.id === activeId)!;

<Header title={item.label} description={item.description} breadcrumbs={item.breadcrumbs} />`,
      render: () => <ConfigHeaderDemo />,
    },
  ],
  props: [
    { name: "title", type: "string", description: "El `<h1>` de la pantalla." },
    { name: "description", type: "string", description: "Una línea bajo el título." },
    { name: "breadcrumbs", type: "string[]", default: "[]", description: "Migas sobre el título; con array vacío no se renderizan." },
    { name: "className", type: "string", description: "Se mezcla con el `<header>` (`h-20 border-b bg-surface px-8`)." },
    { name: "...props", type: 'React.HTMLAttributes<HTMLElement>', description: "Atributos nativos del `<header>`. Reenvía `ref`." },
  ],
  choose: {
    when: ["Una página fuera del AdminShell necesita su franja superior con migas y buscador."],
    instead: [
      { need: "La aplicación ya usa el AdminShell", use: "app-header" },
      { need: "Es el título de la pantalla", use: "page-header" },
      { need: "Es el título de una sección", use: "section-header" },
    ],
  },
  guidelines: {
    do: [
      "Deriva `title`, `description` y `breadcrumbs` de navigationConfig, no los escribas dos veces.",
      "Úsalo como cabecera de una app clásica con scroll interno en PageShell; su `shrink-0` y el borde inferior están pensados para ahí.",
    ],
    dont: [
      "No lo uses como cabecera de una tarjeta o sección: para eso están PageHeader y SectionHeader.",
      "No combines Header con AppHeader: pertenecen a shells distintos.",
    ],
  },
  visual: headerVisual,
  related: ["page-shell", "app-header", "breadcrumbs", "page-header"],
});
