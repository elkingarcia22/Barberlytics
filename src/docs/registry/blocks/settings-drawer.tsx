import { SettingsIndex } from "@/components/blocks";
import { ThemaIcon } from "@/icons";
import { defineEntry, definePlayground } from "../types";
import { noop } from "./visuals/faces";
import { settingsDrawerVisual, SettingsScene } from "./visuals/settingsDrawerVisuals";

export const settingsDrawerEntry = defineEntry({
  id: "settings-drawer",
  name: "SettingsDrawer",
  group: "blocks",
  description: "Configurar una pantalla sin salir de ella. Un borrador repartido en pestañas, cada regla en su página y un solo guardado al pie, que dice si falta guardar. SettingsIndex es la lista de reglas con lo que dice cada una hoy.",
  importPath: 'import { SettingsDrawer, SettingsIndex } from "@/components/blocks"',
  sourcePath: "src/components/blocks/SettingsDrawer.tsx",
  status: "beta",
  tags: ["bloque", "ajustes", "cajón", "reglas"],
  playground: definePlayground({
    layout: "start",
    controls: {
      title: { type: "text", label: "Grupo", default: "Momentos" },
      hint: { type: "text", label: "Línea", default: "" },
      badge: { type: "text", label: "Cuenta", default: "1 de 2 activos" },
      off: { type: "boolean", label: "La segunda, apagada", default: true },
    },
    render: ({ title, hint, badge, off }) => (
      <div className="w-full max-w-xl">
        <SettingsIndex
          title={title}
          hint={hint || undefined}
          badge={badge || undefined}
          onOpen={noop}
          items={[
            { id: "late", icon: <ThemaIcon name="clock" />, tone: "warning", title: "Van tarde", summary: "Escribir a los 7 días de pasar su ritmo" },
            { id: "new", icon: <ThemaIcon name="users" />, title: "Primera visita", summary: off ? "Apagado" : "Un mensaje al día siguiente", off },
          ]}
        />
      </div>
    ),
    code: ({ title, hint, badge, off }) => `<SettingsIndex
  title="${title}"${hint ? `\n  hint="${hint}"` : ""}${badge ? `\n  badge="${badge}"` : ""}
  onOpen={abrir}
  items={[
    { id: "tarde", icon: <Clock />, tone: "warning", title: "Van tarde", summary: "Escribir a los 7 días de pasar su ritmo" },
    { id: "nuevo", icon: <Users />, title: "Primera visita", summary: "${off ? "Apagado" : "Un mensaje al día siguiente"}"${off ? ", off: true" : ""} },
  ]}
/>`,
  }),
  examples: [
    {
      id: "full",
      title: "Configurar seguimiento",
      description: "Abre una regla, cámbiala y vuelve: el pie avisa de que falta guardar.",
      code: `<SettingsDrawer
  open={open}
  onClose={cerrar}
  title="Configurar seguimiento"
  tabs={TABS}
  tab={tab}
  onTabChange={setTab}
  page={regla && { title: regla.title, onBack: volver, content: <Regla borrador={borrador} onChange={setBorrador} /> }}
  dirty={cambio}
  valid={valido}
  pending={guardar.isPending}
  onSave={() => guardar.mutate(borrador)}
  onDiscard={() => setBorrador(guardado)}
  labels={{ dirty: "Hay cambios sin guardar", clean: "Todo guardado", discard: "Descartar", save: "Guardar" }}
>
  <SettingsIndex title="Momentos" badge="2 de 3 activos" items={reglas} onOpen={abrir} />
</SettingsDrawer>`,
      render: () => <SettingsScene />,
    },
  ],
  props: [
    { name: "open", type: "boolean", description: "Si el cajón está abierto." },
    { name: "onClose", type: "() => void", description: "Al cerrar. Lo que no se guardó se olvida." },
    { name: "title", type: "string", description: "Qué se configura. En SettingsIndex, el nombre del grupo." },
    { name: "description", type: "string", description: "Una línea bajo el título." },
    { name: "tabs", type: "TabItem[]", default: "[]", description: "Los temas. Con uno solo no hay tira." },
    { name: "tab / onTabChange", type: "string / (id) => void", description: "La pestaña abierta y el cambio." },
    { name: "page", type: "{ title, onBack, content } | null", description: "La regla abierta: ocupa el cajón y conserva el borrador." },
    { name: "dirty", type: "boolean", description: "Hay algo distinto de lo guardado. Sin cambios, el pie está apagado." },
    { name: "valid", type: "boolean", default: "true", description: "Lo que hay se puede guardar." },
    { name: "pending", type: "boolean", default: "false", description: "Se está guardando." },
    { name: "onSave / onDiscard", type: "() => void", description: "Guardar el borrador entero o volver a lo guardado." },
    { name: "labels", type: "{ dirty, clean, discard, save }", description: "Los cuatro textos del pie." },
    { name: "loading", type: "boolean", default: "false", description: "La silueta, sin pie." },
    { name: "error", type: "string", description: "Por qué no se pudo traer. Sin pie." },
    { name: "size", type: 'DrawerShellProps["size"]', default: '"3xl"', description: "El ancho del cajón." },
    { name: "testId", type: "string", description: "`data-testid` del cuerpo. El pie usa el mismo con `-discard` y `-save`." },
    { name: "children", type: "ReactNode", description: "Lo de la pestaña abierta." },
    { name: "hint", type: "string", description: "De SettingsIndex: una línea bajo el nombre del grupo." },
    { name: "badge", type: "string", description: "De SettingsIndex: cuántas están activas." },
    { name: "items", type: "{ id, icon, tone?, title, summary, off?, testId? }[]", description: "De SettingsIndex: las reglas. `summary` es lo que dicen hoy." },
    { name: "onOpen", type: "(id: string) => void", description: "De SettingsIndex: al tocar una regla." },
  ],
  choose: {
    when: ["Varias reglas de una misma pantalla que se revisan y se guardan juntas."],
    instead: [
      { need: "Crear o cambiar una sola cosa", use: "form-drawer" },
      { need: "Los controles de cada ajuste", use: "settings" },
      { need: "Los ajustes de toda la barbería", use: "module-shell" },
    ],
    pitfalls: ["No guarda el borrador por ti: es un estado de quien lo usa.", "Cerrar con cambios no pregunta: los olvida. El pie ya lo venía diciendo."],
  },
  guidelines: {
    do: ["Escribe el resumen como lo diría alguien del negocio: «Un mensaje 3 días antes»."],
    dont: ["No metas dentro un botón de guardar por regla."],
  },
  visual: settingsDrawerVisual,
  related: ["settings", "form-drawer", "panel-subpage", "drawer-shell"],
});
