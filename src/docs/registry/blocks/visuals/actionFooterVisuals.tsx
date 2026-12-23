import * as React from "react";
import { toast } from "sonner";
import { ActionFooter, ActionMenu, type FooterAction } from "@/components/blocks";
import { PanelBox, PanelBoxHead } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { Face, noop } from "./faces";

/** La ficha de ActionFooter y ActionMenu: las salidas de un caso de seguimiento, en orden. */

export const ACTIONS: readonly FooterAction[] = [
  { id: "book", label: "Agendar", icon: <ThemaIcon name="calendarAdd" />, onSelect: noop },
  { id: "write", label: "Escribir", icon: <ThemaIcon name="mail" />, onSelect: noop },
  { id: "later", label: "Dejar para luego", icon: <ThemaIcon name="clock" />, options: [{ id: "3", label: "En 3 días", onSelect: noop }, { id: "7", label: "En una semana", onSelect: noop }] },
  { id: "done", label: "Marcar como hecho", icon: <ThemaIcon name="check" />, onSelect: noop, menuOnly: true },
  { id: "drop", label: "No insistir más", icon: <ThemaIcon name="close" />, onSelect: noop, tone: "danger" },
];

const CASE = (
  <PanelBox>
    <PanelBoxHead title="Venía cada 24 días" description="La última, hace 2 meses con Mateo" />
  </PanelBox>
);

function CaseFace({ foot }: { foot: React.ReactNode }) {
  return <Face width={520} title="Julián Torres" description="Pasó su ritmo hace 12 días" foot={foot}>{CASE}</Face>;
}

/** Un caso de verdad: cada salida avisa qué hizo. */
export function CaseScene() {
  const [last, setLast] = React.useState<string | null>(null);
  const live = ACTIONS.map((action) => ({
    ...action,
    onSelect: () => {
      setLast(action.label);
      toast.success(`${action.label}: Julián Torres`);
    },
    options: action.options?.map((option) => ({ ...option, onSelect: () => setLast(`${action.label} · ${option.label}`) })),
  }));
  return (
    <div className="flex w-full max-w-lg flex-col rounded-2xl border border-border bg-surface text-left shadow-card">
      <div className="p-5"><PanelBox><PanelBoxHead title="Julián Torres" description={last ? `Lo último: ${last}` : "Venía cada 24 días. La última, hace 2 meses"} /></PanelBox></div>
      <div className="border-t border-border px-5 py-3"><ActionFooter actions={live} /></div>
    </div>
  );
}

export const actionFooterVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Se pasan en orden. El bloque decide cuáles se ven y cuáles van en «⋮».",
    items: [
      { id: "end", label: "A la derecha", note: "El pie de un cajón: la principal, al final.", code: "<ActionFooter actions={acciones} />", render: () => <Miniature width={480} height={32} scale={0.75}><div className="w-[480px]"><ActionFooter actions={ACTIONS} /></div></Miniature> },
      { id: "stretch", label: "A todo el ancho", note: "El pie de un panel: la principal ocupa lo que queda.", code: '<ActionFooter layout="stretch" maxVisible={1} actions={acciones} />', render: () => <Miniature width={360} height={36} scale={0.85}><div className="w-[360px]"><ActionFooter layout="stretch" maxVisible={1} actions={ACTIONS} /></div></Miniature> },
      { id: "menu", label: "ActionMenu", note: "Solo el «⋮», al lado de un botón que ya existe.", code: "<ActionMenu actions={otras} />", render: () => <div className="flex items-center gap-2"><Button>Cobrar</Button><ActionMenu actions={ACTIONS.slice(2)} /></div> },
    ],
  },
  anatomy: {
    lead: "Una manda, una o dos acompañan y el resto espera en el menú.",
    render: () => (
      <Pinned pins={[{ left: "3%", top: "0%" }, { left: "29%", top: "0%" }, { left: "62%", top: "0%" }, { left: "87%", top: "0%" }]}>
        <div className="w-[446px] pt-3"><ActionFooter actions={ACTIONS} /></div>
      </Pinned>
    ),
    marks: ["«⋮»: lo que se usa poco y, al final y en rojo, lo que no se puede deshacer.", "La que necesita elegir algo antes: abre sus opciones.", "La segunda, sin color.", "La recomendada: la primera de la lista y la única con color."],
  },
  cases: {
    items: [
      { id: "danger", label: "Lo que no se deshace", note: "`danger` va siempre al menú, salvo que sea la principal.", code: '{ id: "drop", label: "No insistir más", tone: "danger" }', render: () => <Miniature width={420} height={32} scale={0.75}><div className="w-[420px]"><ActionFooter actions={[ACTIONS[0], ACTIONS[4], { ...ACTIONS[3] }]} /></div></Miniature> },
      { id: "single", label: "Una sola en el menú", note: "Un menú de una opción sobra: sale como botón.", code: "<ActionMenu actions={[una]} />", render: () => <ActionMenu actions={[ACTIONS[1]]} /> },
      { id: "one", label: "Solo la principal", note: "Sin menú ni hueco.", code: "<ActionFooter actions={[agendar]} />", render: () => <Miniature width={300} height={32} scale={0.8}><div className="w-[300px]"><ActionFooter actions={[ACTIONS[0]]} /></div></Miniature> },
    ],
  },
  states: {
    items: [
      { id: "ready", label: "Disponible", render: () => <Miniature width={520} height={217} scale={0.65}><CaseFace foot={<ActionFooter actions={ACTIONS} />} /></Miniature> },
      { id: "busy", label: "En curso", note: "`busy`: se está haciendo una y ninguna responde.", code: "busy={accion.isPending}", render: () => <Miniature width={520} height={217} scale={0.65}><CaseFace foot={<ActionFooter busy actions={ACTIONS} />} /></Miniature> },
      { id: "disabled", label: "Una no se puede", note: "Solo esa se apaga.", code: "{ …, disabled: !tieneCelular }", render: () => <Miniature width={520} height={217} scale={0.65}><CaseFace foot={<ActionFooter actions={ACTIONS.map((action) => (action.id === "write" ? { ...action, disabled: true } : action))} />} /></Miniature> },
    ],
  },
  inAction: { lead: "Un cliente que pasó su ritmo y lo que se puede hacer con él.", hint: "Prueba «Dejar para luego» y el menú «⋮»", render: () => <CaseScene /> },
  rules: [
    {
      title: "Una sola con color",
      bad: { note: "Cinco botones en fila, dos con color: ¿cuál toca?", render: () => <Miniature width={520} height={260} scale={0.6}><CaseFace foot={<div className="flex flex-wrap justify-end gap-2"><Button variant="destructive">No insistir más</Button><Button variant="outline">Marcar como hecho</Button><Button variant="outline">Dejar para luego</Button><Button>Escribir</Button><Button>Agendar</Button></div>} /></Miniature> },
      good: { note: "La recomendada se ve sola; el resto sigue a mano.", render: () => <Miniature width={520} height={217} scale={0.6}><CaseFace foot={<ActionFooter actions={ACTIONS} />} /></Miniature> },
    },
    {
      title: "Lo que no se deshace, lejos",
      bad: { note: "Al lado de la que más se usa: un toque de más y se pierde.", render: () => <Miniature width={520} height={215} scale={0.6}><CaseFace foot={<><Button variant="destructive">No insistir más</Button><Button>Agendar</Button></>} /></Miniature> },
      good: { note: "Detrás de «⋮», en rojo y al final.", render: () => <Miniature width={520} height={215} scale={0.6}><CaseFace foot={<ActionFooter actions={[ACTIONS[0], ACTIONS[1], ACTIONS[4], ACTIONS[3]]} />} /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por «⋮» y por cada botón, hasta la principal" },
    { key: "Enter / Espacio", does: "hace la acción o abre su menú" },
    { key: "Flechas", does: "dentro de un menú, recorren las opciones" },
    { key: "Escape", does: "cierra el menú y devuelve el foco a su botón" },
  ],
  checks: [
    { id: "order", title: "El orden es la recomendación", detail: "La primera cambia según el caso, no según el diseño.", code: "actions={[siguiente(caso), ...resto]}" },
    { id: "danger", title: "Lo irreversible se marca", detail: "Y se confirma al tocarlo.", code: 'tone: "danger"' },
    { id: "verb", title: "Un verbo por acción", detail: "«Agendar», no «Agenda».", code: 'label: "Agendar"' },
    { id: "busy", title: "No se hacen dos a la vez", detail: "Apaga el pie mientras una está en curso.", code: "busy={accion.isPending}" },
  ],
  history: [{ date: "22 dic 2026", title: "En pantalla chica, una sola línea", body: "El principal se lleva el ancho; lo demás va en el «⋮»." }, { date: "18 dic 2026", title: "Nacen ActionFooter y ActionMenu", body: "El caso de Seguimiento, el panel de la cita y DetailDrawer tenían cada uno su menú de tres puntos." }],
};
