import * as React from "react";
import { NumberField, SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms";
import { defineEntry, definePlayground } from "../types";
import { settingsVisual } from "./visuals/settingsVisuals";

function Demo({ variant = "plain" }: { variant?: "plain" | "card" }) {
  const [active, setActive] = React.useState(true);
  const [days, setDays] = React.useState<number | null>(7);
  return (
    <div className="w-full max-w-lg">
      <SettingsBlock title="Seguimiento" hint="Cuándo se llama a quien no ha vuelto." variant={variant}>
        <SettingsSwitch label="Crear tareas" hint="Aparecen en «Por hacer»." checked={active} onCheckedChange={setActive} />
        <SettingsRow label="Días de espera" hint="Desde que debía volver." htmlFor={`days-${variant}`}>
          <NumberField id={`days-${variant}`} value={days} onValueChange={setDays} min={1} max={60} />
        </SettingsRow>
      </SettingsBlock>
    </div>
  );
}

export const settingsEntry = defineEntry({
  id: "settings",
  name: "Settings",
  group: "forms",
  description:
    "Las filas de una configuración: el nombre y su explicación a la izquierda, el control a la derecha. Van agrupadas con un título, llevan cualquier control y hay una lista para encender y apagar.",
  importPath: 'import { SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms"',
  sourcePath: "src/components/forms/Settings.tsx",
  status: "beta",
  tags: ["form", "switch"],
  playground: definePlayground({
    layout: "start",
    controls: {
      variant: { type: "select", label: "Bloque", options: ["plain", "card"], default: "plain" },
      title: { type: "text", label: "Título", default: "Seguimiento" },
      hint: { type: "text", label: "Explicación", default: "Cuándo se llama a quien no ha vuelto." },
      footer: { type: "text", label: "Nota al pie", default: "" },
    },
    render: ({ variant, title, hint, footer }) => (
      <div className="w-full max-w-lg">
        <SettingsBlock variant={variant as "plain" | "card"} title={title} hint={hint || undefined} footer={footer || undefined}>
          <SettingsSwitch label="Crear tareas" hint="Aparecen en «Por hacer»." checked onCheckedChange={() => undefined} />
          <SettingsRow label="Días de espera" hint="Desde que debía volver." htmlFor="play-days">
            <NumberField id="play-days" value={7} onValueChange={() => undefined} min={1} max={60} />
          </SettingsRow>
        </SettingsBlock>
      </div>
    ),
    code: ({ variant, title, hint, footer }) => `<SettingsBlock${variant === "card" ? ' variant="card"' : ""} title="${title}"${hint ? ` hint="${hint}"` : ""}${footer ? ` footer="${footer}"` : ""}>
  <SettingsSwitch label="Crear tareas" hint="Aparecen en «Por hacer»." checked={active} onCheckedChange={setActive} />
  <SettingsRow label="Días de espera" hint="Desde que debía volver." htmlFor="days">
    <NumberField id="days" value={days} onValueChange={setDays} min={1} max={60} />
  </SettingsRow>
</SettingsBlock>`,
  }),
  examples: [
    {
      id: "plain",
      title: "En un cajón",
      description: "Sin caja: el cajón ya es el marco.",
      layout: "start",
      code: `<SettingsBlock title="Seguimiento" hint="Cuándo se llama a quien no ha vuelto.">
  <SettingsSwitch label="Crear tareas" hint="Aparecen en «Por hacer»." checked={active} onCheckedChange={setActive} />
  <SettingsRow label="Días de espera" hint="Desde que debía volver." htmlFor="days">
    <NumberField id="days" value={days} onValueChange={setDays} min={1} max={60} />
  </SettingsRow>
</SettingsBlock>`,
      render: () => <Demo />,
    },
    {
      id: "card",
      title: "Con su tarjeta",
      description: "Sobre el fondo de una página o de un panel.",
      layout: "start",
      code: `<SettingsBlock variant="card" title="Seguimiento">…</SettingsBlock>`,
      render: () => <Demo variant="card" />,
    },
  ],
  props: [
    { name: "SettingsBlock · title, hint, action, footer", type: "string · ReactNode", description: "El título del grupo, su explicación, un botón a la derecha y una nota al pie." },
    { name: "SettingsBlock · variant", type: '"plain" | "card"', default: '"plain"', description: "Sin caja o con la suya." },
    { name: "SettingsRow · label, hint, icon", type: "string · ReactNode · GlyphIcon", description: "Qué se ajusta y qué cambia al hacerlo." },
    { name: "SettingsRow · htmlFor", type: "string", description: "El id del control, para que el nombre lo enfoque." },
    { name: "SettingsRow · layout", type: '"columns" | "inline" | "stacked"', description: "Dos columnas, todo en una línea o el control debajo." },
    { name: "SettingsSwitch · checked, onCheckedChange, disabled", type: "boolean · (checked) => void · boolean", description: "El interruptor, controlado." },
  ],
  choose: {
    when: ["Una pantalla de ajustes: nombre y explicación a la izquierda, control a la derecha."],
    instead: [
      { need: "Es un formulario de alta o edición", use: "field" },
      { need: "Es una lista de registros", use: "list-item" },
    ],
    pitfalls: ["En `card` la ayuda (`hint`) no se ve: si es imprescindible, ponla en `footer`.", "Un campo que ocupa todo el ancho tapa el nombre en `card`: dale un ancho, como `w-32`."],
  },
  guidelines: {
    do: ["Di en `hint` qué cambia, no cómo se usa el control.", "Agrupa por lo que la persona quiere lograr, no por tipo de control."],
    dont: ["No pongas `card` dentro de otra tarjeta."],
  },
  visual: settingsVisual,
  related: ["field", "form-section", "switch"],
});
