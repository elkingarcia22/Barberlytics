import { ModuleShell, PageActions } from "@/components/blocks";
import { ThemaIcon } from "@/icons";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { defineEntry, definePlayground } from "../types";
import { noop, PageFrame } from "./visuals/faces";
import { ModuleScene, moduleShellVisual } from "./visuals/moduleShellVisuals";

const ROWS = (
  <ListItemGroup>
    <ListItem size="sm" title="Julián Torres" description="Con Mateo · hace 2 meses" />
    <ListItem size="sm" title="Felipe Moreno" description="Con Andrés · hace 6 semanas" />
  </ListItemGroup>
);

export const moduleShellEntry = defineEntry({
  id: "module-shell",
  name: "ModuleShell",
  group: "blocks",
  description: "El marco de las pantallas de un módulo. Pone las migas en la cabecera de la aplicación, el título con su línea y las acciones. Suma una pestaña por pantalla y el aviso de quien no tiene permiso.",
  importPath: 'import { ModuleShell } from "@/components/blocks"',
  sourcePath: "src/components/blocks/ModuleShell.tsx",
  status: "beta",
  tags: ["bloque", "módulo", "pestañas", "cabecera"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      title: { type: "text", label: "Título", default: "Clientes" },
      description: { type: "text", label: "Línea", default: "Quién viene y a quién llamar." },
      withTabs: { type: "boolean", label: "Con pestañas", default: true },
      forbidden: { type: "boolean", label: "Sin permiso", default: false },
    },
    render: ({ title, description, withTabs, forbidden }) => (
      <PageFrame>
        <ModuleShell breadcrumbs={[title]} title={title} description={description} tabs={withTabs ? [{ id: "a", label: "Seguimiento" }, { id: "b", label: "Lista" }] : []} tab="a" onTabChange={noop} forbidden={forbidden ? "Esto lo ve quien administra la barbería" : undefined}>
          {ROWS}
        </ModuleShell>
      </PageFrame>
    ),
    code: ({ title, description, withTabs, forbidden }) => `<ModuleShell
  breadcrumbs={["${title}"]}
  title="${title}"
  description="${description}"${withTabs ? "\n  tabs={tabs}\n  tab={tab}\n  onTabChange={(id) => navigate(RUTAS[id])}" : ""}${forbidden ? '\n  forbidden="Esto lo ve quien administra la barbería"' : ""}
>
  <Pantalla />
</ModuleShell>`,
  }),
  examples: [
    {
      id: "module",
      title: "Un módulo con tres pantallas",
      description: "Cambia de pestaña. La acción solo está donde sirve.",
      layout: "stretch",
      code: `<ModuleShell
  breadcrumbs={["Clientes"]}
  title="Clientes"
  description="Quién viene, quién dejó de venir y a quién llamar."
  tabs={TABS}
  tab={tab}
  onTabChange={(id) => navigate(RUTAS[id])}
  actions={tab === "lista" && <Button>Crear cliente</Button>}
>
  <Pantalla />
</ModuleShell>`,
      render: () => <ModuleScene />,
    },
    {
      id: "page-actions",
      title: "Sus acciones, también en el teléfono",
      description: "PageActions recibe una lista. En escritorio son botones; por debajo de 1024 px, una fila dentro de la pantalla: la principal en su icono, a la derecha, y el resto en «⋮».",
      layout: "stretch",
      code: `<ModuleShell
  title="Horas de trabajo"
  phoneDescription={false}
  back
  actions={
    <PageActions
      actions={[
        { id: "copy", label: "Copiar semana anterior", icon: <ThemaIcon name="copy" />, onSelect: copiar },
        { id: "new", label: "Nuevo horario", icon: <ThemaIcon name="plus" />, primary: true, onSelect: crear },
      ]}
    />
  }
>
  <Pantalla />
</ModuleShell>`,
      render: () => (
        <PageFrame>
          <ModuleShell
            breadcrumbs={["Equipo", "Horas de trabajo"]}
            title="Horas de trabajo"
            description="Quién trabaja cada día."
            phoneDescription={false}
            actions={
              <PageActions
                actions={[
                  { id: "copy", label: "Copiar semana anterior", icon: <ThemaIcon name="copy" />, onSelect: noop },
                  { id: "new", label: "Nuevo horario", icon: <ThemaIcon name="plus" />, primary: true, onSelect: noop },
                ]}
              />
            }
          >
            {ROWS}
          </ModuleShell>
        </PageFrame>
      ),
    },
    {
      id: "loading",
      title: "Mientras llega el nombre",
      description: "Sin título solo salen las migas. Al llegar los datos entra la cabecera completa.",
      layout: "stretch",
      code: `<QueryBoundary
  query={detalle}
  loading={<ModuleShell breadcrumbs={migas("…")}><SkeletonDetail /></ModuleShell>}
>
  {(data) => <ModuleShell breadcrumbs={migas(data.name)} title={data.name}>…</ModuleShell>}
</QueryBoundary>`,
      render: () => (
        <PageFrame>
          <ModuleShell breadcrumbs={["Fidelización", "Campañas", "…"]}>{ROWS}</ModuleShell>
        </PageFrame>
      ),
    },
  ],
  props: [
    { name: "phoneDescription", type: "string | false", description: "La línea por debajo de 1024 px: otra más corta o ninguna (`false`). Sin ella, la misma." },
    { name: "back", type: "boolean", description: "En el teléfono, «Atrás» hacia la miga anterior. Sale solo si no hay pestañas; una pantalla de adentro que sí las tiene lo pide." },
    { name: "breadcrumbs", type: "BreadcrumbItem[]", description: "El camino hasta aquí. Un texto es donde se está; `{ label, onClick }` lleva a ese nivel." },
    { name: "title", type: "ReactNode", description: "El nombre del módulo o del registro. Sin él no hay cabecera, solo migas." },
    { name: "description", type: "string", description: "Una línea: para qué sirve o cómo va." },
    { name: "leading", type: "ReactNode", description: "La foto o el icono antes del título, en una ficha." },
    { name: "meta", type: "ReactNode", description: "Datos sueltos bajo el título: «8 barberos», «6 trabajan hoy»." },
    { name: "actions", type: "ReactNode", description: "A la derecha del título. No salen si `forbidden` trae texto." },
    { name: "tabs", type: "TabItem[]", default: "[]", description: "Las pantallas del módulo. Con una sola no se pinta la tira." },
    { name: "tab", type: "string", description: "La pestaña abierta. Sin ella, la primera." },
    { name: "onTabChange", type: "(id: string) => void", description: "Al tocar otra pestaña. Lo normal es navegar a su ruta." },
    { name: "forbidden", type: "string", description: "Por qué no se puede ver. Sustituye a las pestañas y al contenido." },
    { name: "className", type: "string", description: "Clases del contenedor." },
    { name: "children", type: "ReactNode", description: "La pantalla de la pestaña abierta." },
    { name: "PageActions.actions", type: "{ id, label, icon, onSelect, primary?, quiet?, textOnly?, disabled?, blockedReason?, testId? }[]", description: "Las acciones de la pantalla. La `primary` es el botón lleno y, en el teléfono, cierra la fila, a la derecha; las demás van en «⋮»." },
    { name: "PageActions.isBlocked", type: "boolean", default: "false", description: "Un panel tomó la pantalla: en el teléfono la fila se queda quieta debajo." },
  ],
  choose: {
    when: ["Una pantalla del producto, sola o con hermanas en pestañas.", "La ficha de un registro que ocupa la página entera."],
    instead: [
      { need: "Solo un título, en una página que no es de un módulo", use: "page-header" },
      { need: "Vistas de una misma lista", use: "data-list-block" },
      { need: "Ver un registro sin dejar la lista", use: "drawer-shell" },
    ],
    pitfalls: ["No navega: `onTabChange` dice qué se tocó y quien lo monta cambia la ruta.", "Las migas salen en la cabecera de la aplicación. Fuera del marco (una prueba suelta) no se ven."],
  },
  guidelines: {
    do: ["Pasa las acciones con `PageActions`: sueltas, en el teléfono se apilan bajo el título.", "Pasa los filtros comunes de una pestaña a otra al navegar.", "Haz un componente por módulo (`Customers2Shell`) que fije migas, título y pestañas."],
    dont: ["No pongas más de cinco pestañas: revisa si dos son la misma pantalla con otro filtro."],
  },
  visual: moduleShellVisual,
  related: ["page-header", "thema-tabs", "breadcrumbs", "metric-row"],
});
