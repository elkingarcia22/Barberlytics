import * as React from "react";
import { InlineList, PanelField } from "@/components/panel";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { panelFieldVisual } from "./visuals/listVisuals";

const BARBERS = ["Mateo Vargas", "Daniela Osorio", "Emilio Rojas"];

function FieldDemo({ withValue, locked }: { withValue: boolean; locked: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [barber, setBarber] = React.useState(withValue ? BARBERS[0] : "");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <PanelField
        eyebrow="Barbero"
        value={barber}
        placeholder="Elige el barbero"
        detail={barber ? "Su barbero de siempre" : undefined}
        icon="users"
        round
        open={open}
        onOpen={locked ? undefined : () => setOpen((current) => !current)}
        locked={locked}
        lockedHint="Es la columna de este barbero"
      >
      {open && (
        <InlineList title="¿Con quién?" description="Los barberos de la sucursal." onClose={() => setOpen(false)}>
          <div role="radiogroup" className="flex flex-col gap-1">
            {BARBERS.map((name) => (
              <SelectableRow key={name} role="radio" checked={barber === name} label={name} onClick={() => { setBarber(name); setOpen(false); }}>
                <Text as="span" weight="medium">{name}</Text>
              </SelectableRow>
            ))}
          </div>
        </InlineList>
      )}
      </PanelField>
    </div>
  );
}

function ListWithFooterDemo() {
  const [picked, setPicked] = React.useState<string | null>("mié 1:00 p. m.");
  const slots = ["mié 1:00 p. m.", "mié 10:00 a. m.", "vie 1:00 p. m."];
  return (
    <div className="w-full max-w-sm">
      <InlineList
        title="Para agendarlo"
        description="Huecos reales con su barbero."
        onClose={() => setPicked(null)}
        footer={<Button className="flex-1" disabled={!picked}>{picked ? `Agendar ${picked}` : "Elige un hueco"}</Button>}
      >
        <div role="radiogroup" className="flex flex-col gap-1">
          {slots.map((slot) => (
            <SelectableRow key={slot} role="radio" checked={picked === slot} label={slot} onClick={() => setPicked(slot)}>
              <Text as="span" weight="medium">{slot}</Text>
            </SelectableRow>
          ))}
        </div>
      </InlineList>
    </div>
  );
}

export const panelFieldEntry = defineEntry({
  id: "panel-field",
  name: "PanelField",
  group: "selection",
  description:
    "El campo del panel: se lee como un select con foto, con el nombre del campo, lo elegido y un detalle. Al tocarlo, la misma tarjeta se abre con su lista (InlineList). Es la pieza de «Crear cita», del panel de la cita y de la ficha del cliente. Un dato que se puede cambiar se ve así en todo el producto.",
  importPath: 'import { PanelField, InlineList } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelField.tsx",
  status: "beta",
  tags: ["panel", "field", "inline"],
  playground: definePlayground({
    controls: {
      withValue: { type: "boolean", label: "Con valor", default: true },
      locked: { type: "boolean", label: "Bloqueado", default: false },
    },
    render: ({ withValue, locked }) => <FieldDemo key={`${withValue}-${locked}`} withValue={withValue} locked={locked} />,
    code: ({ locked }) => `<PanelField
  eyebrow="Barbero"
  value={barber}
  placeholder="Elige el barbero"
  detail="Su barbero de siempre"
  icon="users"
  round
  open={open}
  ${locked ? 'locked\n  lockedHint="Es la columna de este barbero"' : "onOpen={() => setOpen(!open)}"}
>
  <InlineList title="¿Con quién?" onClose={() => setOpen(false)}>…</InlineList>
</PanelField>`,
  }),
  examples: [
    {
      id: "inline-footer",
      title: "Lista con su acción al pie",
      description: "Lo que se elige en la lista se confirma con el botón del pie, que dice qué va a pasar («Agendar mié 1:00 p. m.»).",
      layout: "start",
      code: `<InlineList title="Para agendarlo" onClose={close} footer={<Button className="flex-1">Agendar {picked}</Button>}>
  <SelectableRow role="radio" … />
</InlineList>`,
      render: () => <ListWithFooterDemo />,
    },
  ],
  props: [
    { name: "eyebrow", type: "string", description: "El nombre del campo, encima de lo elegido." },
    { name: "value", type: "string", description: "Lo elegido; vacío muestra `placeholder`." },
    { name: "placeholder", type: "string", description: "Lo que se lee sin nada elegido." },
    { name: "detail", type: "string", description: "Una línea más, pequeña." },
    { name: "imageUrl / icon / leading", type: "string / IconName / ReactNode", description: "La foto, el icono de reserva o lo que vaya a la izquierda." },
    { name: "round", type: "boolean", default: "false", description: "Foto redonda: es una persona." },
    { name: "open / onOpen", type: "boolean / () => void", description: "Si su lista está abierta y cómo abrirla. Sin `onOpen` es solo lectura." },
    { name: "locked / lockedHint", type: "boolean / string", description: "Ya no se puede cambiar: candado y su porqué." },
    { name: "action", type: "ReactNode", description: "Una acción a la derecha cuando el campo no se abre (sin `onOpen`): lo que se hace con ese dato —«Ver historial», «Agregar»—. El campo sigue leyéndose como dato, no como botón." },
    { name: "children", type: "ReactNode", description: "Lo que se abre, dentro de la misma tarjeta: su InlineList. Solo se pinta con `open`." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) del campo." },
  ],
  choose: {
    when: ["Un dato del panel que se puede cambiar: cliente, barbero, servicio, hora."],
    instead: [
      { need: "Es un campo de un formulario con etiqueta encima", use: "single-select" },
      { need: "Es una fila de configuración", use: "settings" },
    ],
  },
  guidelines: {
    do: ["Pon la lista como `children`: la tarjeta crece y no hace falta otra cabecera.", "Pon la acción que confirma en el pie de la lista, con el verbo y lo elegido."],
    dont: ["No lo uses para datos que no se pueden cambiar ni abrir: ahí va un texto o un InfoRow."],
  },
  visual: panelFieldVisual,
  related: ["inline-list", "panel-question", "panel-card", "selectable-row"],
});
