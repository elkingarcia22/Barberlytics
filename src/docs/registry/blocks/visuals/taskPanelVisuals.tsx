import * as React from "react";
import { PickerField, TaskCard, TaskPanel, type TaskCardProps } from "@/components/blocks";
import { PanelField, PanelQuestion, PanelSubpage } from "@/components/panel";
import { SkeletonPanel } from "@/components/feedback";
import { Field } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { Face, noop } from "./faces";
import { SERVICES } from "./pickerFieldVisuals";

/** La ficha de TaskPanel: una venta sin cita que se va armando. El panel se dibuja quieto; «En acción» abre el de verdad. */

const DONE: TaskCardProps = {
  head: { title: "Hoy · 3:00 p. m.", lead: "Con Mateo · 75 min" },
  summary: { label: "2 servicios · 75 min", value: "$ 68.000" },
  action: { label: "Registrar y cobrar", icon: <ThemaIcon name="check" />, onClick: noop },
};
const START: TaskCardProps = {
  head: { title: "Hoy · 3:00 p. m.", lead: "Elige qué se hizo y quién lo hizo" },
  action: { label: "Elige un servicio", onClick: noop, disabled: true },
};

function Questions({ filled = true }: { filled?: boolean }) {
  return (
    <>
      <PanelQuestion title="¿Quién vino?">
        <PanelField eyebrow="Cliente" value="Cliente de paso" detail="Sin ficha" icon="users" round onOpen={noop} />
      </PanelQuestion>
      <PanelQuestion title="¿Qué se hizo?">
        <PanelField eyebrow="Servicios" value={filled ? "Corte + Barba" : ""} placeholder="Elige qué se hizo" detail={filled ? "75 min · $ 68.000" : undefined} icon="scissors" onOpen={noop} />
      </PanelQuestion>
    </>
  );
}

function PanelFace({ card = DONE, filled = true, children }: { card?: TaskCardProps; filled?: boolean; children?: React.ReactNode }) {
  return <Face title="Venta sin cita">{children ?? <TaskCard {...card}><Questions filled={filled} /></TaskCard>}</Face>;
}

/** El panel de verdad, con sus preguntas y el botón que cambia de texto. */
export function TaskScene() {
  const [open, setOpen] = React.useState(false);
  const [list, setList] = React.useState(true);
  const [picked, setPicked] = React.useState<readonly string[]>([]);
  const chosen = SERVICES.filter((item) => picked.includes(item.id));
  const change = (next: boolean) => {
    setOpen(next);
    setPicked([]);
    setList(true);
  };
  return (
    <>
      <Button variant="outline" onClick={() => change(true)}>Registrar venta sin cita</Button>
      <TaskPanel
        open={open}
        onOpenChange={change}
        title="Venta sin cita"
        head={{ title: "Hoy · 3:00 p. m.", lead: chosen.length > 0 ? `Con Mateo · ${chosen.map((item) => item.label).join(" + ")}` : "Elige qué se hizo" }}
        action={{ label: chosen.length > 0 ? "Registrar y cobrar" : "Elige un servicio", icon: chosen.length > 0 ? <ThemaIcon name="check" /> : undefined, disabled: chosen.length === 0, onClick: () => change(false) }}
      >
        <PanelQuestion title="¿Qué se hizo?">
          <PickerField
            field={{ eyebrow: "Servicios", value: chosen.map((item) => item.label).join(" + "), placeholder: "Elige qué se hizo", icon: "scissors" }}
            open={list}
            onOpenChange={setList}
            list={{ multiple: true, title: "¿Qué se hizo?", options: SERVICES, value: picked, onPick: (id) => setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id])), done: { label: "Listo", disabled: picked.length === 0, onClick: () => setList(false) } }}
          />
        </PanelQuestion>
      </TaskPanel>
    </>
  );
}

const FULL = { width: 420, height: 544 } as const;

export const taskPanelVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El panel completo, o solo la tarjeta en uno que ya existe.",
    items: [
      { id: "panel", label: "TaskPanel", note: "Abre al lado de la página; en el celular sube desde abajo.", code: '<TaskPanel open={open} onOpenChange={setOpen} title="Venta sin cita" head={head} summary={total} action={registrar}>…</TaskPanel>', render: () => <Miniature {...FULL} scale={0.45}><PanelFace /></Miniature> },
      { id: "card", label: "TaskCard", note: "La tarea sin su panel: para una página dentro de otro.", code: "<TaskCard head={head} summary={total} action={registrar}>…</TaskCard>", render: () => <Miniature width={380} height={466} scale={0.5}><TaskCard {...DONE}><Questions /></TaskCard></Miniature> },
    ],
  },
  anatomy: {
    lead: "Arriba cómo va quedando, en medio las preguntas y abajo lo que va a pasar.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "5%" }, { left: "0%", top: "11%" }, { left: "0%", top: "36%" }, { left: "0%", top: "74%" }, { left: "0%", top: "82%" }]}>
        <Miniature {...FULL} scale={0.75}><PanelFace /></Miniature>
      </Pinned>
    ),
    marks: ["Qué se está haciendo: el nombre del panel, de rótulo.", "Lo que va quedando, en grande: la hora, el total o cuántos faltan. Debajo, con quién o qué falta.", "Las preguntas, cada una con sus campos.", "El total de lo que se va a hacer.", "El único botón. Dice lo que va a pasar."],
  },
  cases: {
    items: [
      { id: "read", label: "Para repasar", note: "Sin nada que enviar, `outline` lleva a donde se trabaja.", code: 'action={{ label: "Ver toda la semana", variant: "outline", onClick }}', render: () => <Miniature width={380} height={246} scale={0.6}><TaskCard head={{ title: "4 trabajan hoy", lead: "Viernes 18 de diciembre · 32 horas" }} action={{ label: "Ver toda la semana", variant: "outline", onClick: noop }}><PanelField eyebrow="Mateo" value="9:00 a. m. – 6:00 p. m." icon="clock" /></TaskCard></Miniature> },
      { id: "tone", label: "Con su momento", note: "El color avisa: hay algo esperando.", code: 'tone="warning"', render: () => <Miniature width={380} height={256} scale={0.6}><TaskCard tone="warning" head={{ title: "3 esperan", lead: "2 en el local y 1 en línea" }} action={{ label: "Llamar a Julián", onClick: noop }}><PanelField eyebrow="Sigue" value="Julián Torres" detail="Hace 12 min" icon="users" round /></TaskCard></Miniature> },
      { id: "subpage", label: "Con una página dentro", note: "`subpage` toma el lugar de la tarea y trae su flecha para volver.", code: "subpage={agregando && <PanelSubpage title=\"Agregar nota\" onBack={volver}>…</PanelSubpage>}", render: () => <Miniature width={420} height={270} scale={0.6}><PanelFace><PanelSubpage title="Agregar nota" onBack={noop}><Field label="Nota"><Textarea rows={2} readOnly value="Máquina 2 a los lados" /></Field></PanelSubpage></PanelFace></Miniature> },
    ],
  },
  states: {
    lead: "El botón dice qué falta hasta que no falta nada.",
    items: [
      { id: "missing", label: "Falta algo", note: "Apagado y con el dato que sigue como texto.", code: 'action={{ label: "Elige un servicio", disabled: true, onClick }}', render: () => <Miniature width={420} height={494} scale={0.5}><PanelFace card={START} filled={false} /></Miniature> },
      { id: "ready", label: "Listo", render: () => <Miniature {...FULL} scale={0.5}><PanelFace /></Miniature> },
      { id: "pending", label: "Guardando", note: "`pending` pone el giro y no deja repetir.", code: "action={{ …, pending: crear.isPending }}", render: () => <Miniature {...FULL} scale={0.5}><PanelFace card={{ ...DONE, action: { ...DONE.action!, pending: true } }} /></Miniature> },
      { id: "loading", label: "Cargando", note: "La cabecera se queda; el cuerpo es la silueta.", code: "loading", render: () => <Miniature width={420} height={522} scale={0.5}><PanelFace><SkeletonPanel /></PanelFace></Miniature> },
    ],
  },
  inAction: { lead: "Una venta de alguien que llegó sin cita. El botón cambia cuando ya hay qué cobrar.", hint: "Ábrelo y marca un servicio", render: () => <TaskScene /> },
  rules: [
    {
      title: "Un solo botón principal",
      bad: { note: "Tres salidas del mismo peso: cada venta obliga a pensar.", render: () => <Miniature width={380} height={422} scale={0.5}><TaskCard head={DONE.head}><Questions /><div className="flex flex-wrap gap-2"><Button>Registrar</Button><Button>Cobrar</Button><Button>Guardar para luego</Button></div></TaskCard></Miniature> },
      good: { note: "Lo que se hace casi siempre. Lo demás no va aquí.", render: () => <Miniature width={380} height={466} scale={0.5}><TaskCard {...DONE}><Questions /></TaskCard></Miniature> },
    },
    {
      title: "La cabecera cuenta cómo va",
      bad: { note: "Un título fijo repite el nombre del panel.", render: () => <Miniature width={380} height={466} scale={0.5}><TaskCard {...DONE} head={{ title: "Venta sin cita", lead: "Completa los datos" }}><Questions /></TaskCard></Miniature> },
      good: { note: "La hora y el barbero que ya se eligieron.", render: () => <Miniature width={380} height={466} scale={0.5}><TaskCard {...DONE}><Questions /></TaskCard></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por las preguntas y termina en el botón del pie" },
    { key: "Enter / Espacio", does: "en un campo, abre su lista" },
    { key: "Escape", does: "cierra el panel" },
  ],
  checks: [
    { id: "label", title: "El botón dice el dato", detail: "La hora, el monto o el nombre.", code: 'label: "Cobrar $ 68.000"' },
    { id: "missing", title: "Si falta algo, lo dice", detail: "Un botón apagado sin explicación no ayuda.", code: 'label: falta ? "Elige un servicio" : …' },
    { id: "one", title: "Un panel a la vez", detail: "Abrir otro cierra este.", code: "const [panel, setPanel] = useState<Panel | null>(null)" },
    { id: "forms", title: "Los formularios son páginas", detail: "Nunca un modal sobre el panel.", code: "subpage={…}" },
  ],
  history: [{ date: "31 dic 2026", title: "Una sola cabecera", body: "Se quita el rótulo que repetía el título. El nombre del panel queda pequeño, lo que va quedando manda en grande en la misma cabecera, y el cuerpo empieza por la primera pregunta.", breaking: "Quita `eyebrow` y `aside` de `head`. Deja `lead` en pocas palabras." }, { date: "28 dic 2026", title: "Una segunda salida", body: "`secondary` pone debajo del principal otra forma de terminar lo mismo: agendar y pasar a cobrar." }, { date: "23 dic 2026", title: "Su forma en el teléfono", body: "compactAs la abre como hoja completa (una venta) o como pantalla (los huecos del día). Con la letra grande, el botón de abajo pasa a dos líneas." }, { date: "18 dic 2026", title: "Nacen TaskPanel y TaskCard", body: "Crear cita, las ventas, huecos, cobros, ausencias, horario y la fila comparten la misma forma." }],
};
