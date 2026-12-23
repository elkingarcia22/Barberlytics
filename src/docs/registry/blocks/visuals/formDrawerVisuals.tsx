import * as React from "react";
import { toast } from "sonner";
import { FormDrawer } from "@/components/blocks";
import { Spinner } from "@/components/feedback";
import { Field } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { Face } from "./faces";

/** La ficha de FormDrawer: una nota, una etiqueta y un cliente nuevo. El cajón se dibuja quieto; «En acción» abre el de verdad. */

const SAVE_DELAY_MS = 900;

interface FormFaceProps {
  title?: string;
  description?: string;
  submit?: string;
  disabled?: boolean;
  pending?: boolean;
  width?: number;
  foot?: React.ReactNode;
  children?: React.ReactNode;
}

const NOTE = (
  <Field label="Nota">
    <Textarea rows={3} readOnly value="Le gusta la conversación corta. Máquina 2 a los lados." />
  </Field>
);

function FormFace({ title = "Agregar nota", description = "Julián Torres", submit = "Guardar nota", disabled = false, pending = false, width, foot, children = NOTE }: FormFaceProps) {
  return (
    <Face
      title={title}
      description={description}
      width={width}
      foot={
        foot ?? (
          <>
            <Button variant="outline" disabled={pending}>Cancelar</Button>
            <Button disabled={disabled || pending}>{pending && <Spinner />}{submit}</Button>
          </>
        )
      }
    >
      {children}
    </Face>
  );
}

const CLIENT = (
  <>
    <Field label="Nombre"><Input readOnly value="Julián Torres" /></Field>
    <Field label="Celular"><Input readOnly value="300 123 45 67" /></Field>
    <Field label="Correo" description="Para enviarle el recibo"><Input readOnly placeholder="nombre@correo.com" /></Field>
  </>
);
const TAG = <Field label="Etiqueta"><Input readOnly value="Novios" /></Field>;

/** El cajón o el modal de verdad: escribir, Enter y un guardado que tarda un momento. */
export function FormScene({ as = "drawer" }: { as?: "drawer" | "modal" }) {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const close = () => {
    setOpen(false);
    setText("");
  };
  const save = () => {
    setPending(true);
    timer.current = window.setTimeout(() => {
      setPending(false);
      close();
      toast.success("Etiqueta guardada");
    }, SAVE_DELAY_MS);
  };
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Agregar etiqueta</Button>
      <FormDrawer as={as} open={open} onClose={close} title="Agregar etiqueta" description="Julián Torres" submitLabel="Guardar etiqueta" disabled={!text.trim()} pending={pending} onSubmit={save}>
        <Field label="Etiqueta" required>
          <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Novios, VIP, estudiante" />
        </Field>
      </FormDrawer>
    </>
  );
}

export const formDrawerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Cajón o modal con las mismas props. Depende de cuánto se pregunta.",
    items: [
      { id: "drawer", label: "Cajón", note: "Varios campos, o hay que mirar lo de atrás.", code: '<FormDrawer open={open} onClose={cerrar} title="Crear cliente" submitLabel="Crear cliente" onSubmit={crear}>…</FormDrawer>', render: () => <Miniature width={420} height={402} scale={0.5}><FormFace title="Crear cliente" description="Con el nombre y el celular basta" submit="Crear cliente">{CLIENT}</FormFace></Miniature> },
      { id: "modal", label: "Modal", note: "Una o dos preguntas.", code: '<FormDrawer as="modal" size="sm" title="Agregar etiqueta" submitLabel="Guardar etiqueta" onSubmit={guardar}>…</FormDrawer>', render: () => <Miniature width={384} height={215} scale={0.6}><FormFace width={384} title="Agregar etiqueta" submit="Guardar etiqueta">{TAG}</FormFace></Miniature> },
    ],
  },
  anatomy: {
    lead: "Qué se hace, para quién, los campos y dos botones.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "9%" }, { left: "0%", top: "18%" }, { left: "0%", top: "48%" }, { left: "47%", top: "90%" }, { left: "100%", top: "90%" }]}>
        <Miniature width={420} height={295} scale={0.85}><FormFace /></Miniature>
      </Pinned>
    ),
    marks: ["El título: la acción, con su verbo.", "Sobre quién o sobre qué.", "Los campos, en una columna.", "Cancelar, a la izquierda y sin color.", "El botón que envía. Repite el verbo del título."],
  },
  cases: {
    items: [
      { id: "icon", label: "Con icono", note: "Solo si la acción lo tiene en el resto del producto.", code: "submitIcon={<Send />}", render: () => <Miniature width={420} height={295} scale={0.5}><FormFace title="Escribir por WhatsApp" submit="Abrir WhatsApp" /></Miniature> },
      { id: "rhf", label: "Con React Hook Form", note: "El formulario es tuyo: pásale su `id` y el botón lo envía.", code: '<FormDrawer formId="cliente" …><form id="cliente" onSubmit={handleSubmit(crear)}>…</form></FormDrawer>', render: () => <Miniature width={420} height={402} scale={0.45}><FormFace title="Editar cliente" submit="Guardar cambios">{CLIENT}</FormFace></Miniature> },
    ],
  },
  states: {
    lead: "Lo que cambia en el pie mientras se llena y se envía.",
    items: [
      { id: "missing", label: "Falta algo", note: "`disabled`: el principal no se puede tocar.", code: "disabled={!texto.trim()}", render: () => <Miniature width={420} height={295} scale={0.6}><FormFace disabled><Field label="Nota"><Textarea rows={3} readOnly placeholder="Qué hay que saber" /></Field></FormFace></Miniature> },
      { id: "ready", label: "Listo para enviar", render: () => <Miniature width={420} height={295} scale={0.6}><FormFace /></Miniature> },
      { id: "pending", label: "Guardando", note: "`pending`: los dos botones se apagan y no se cierra a la mitad.", code: "pending={guardar.isPending}", render: () => <Miniature width={420} height={295} scale={0.6}><FormFace pending /></Miniature> },
      { id: "error", label: "Con un error", note: "Lo escrito se queda. El error va en el campo.", code: '<Field error="Escribe el celular con 10 dígitos">', render: () => <Miniature width={420} height={245} scale={0.6}><FormFace title="Crear cliente" submit="Crear cliente"><Field label="Celular" error="Escribe el celular con 10 dígitos"><Input readOnly value="300 123" /></Field></FormFace></Miniature> },
    ],
  },
  inAction: { lead: "Una etiqueta para un cliente. Se envía con el botón o con Enter.", hint: "Ábrelo, escribe y pulsa Enter", render: () => <FormScene as="modal" /> },
  rules: [
    {
      title: "El botón dice lo que hace",
      bad: { note: "«Aceptar» obliga a volver a leer el título.", render: () => <Miniature width={420} height={295} scale={0.55}><FormFace submit="Aceptar" /></Miniature> },
      good: { note: "El verbo y la cosa.", render: () => <Miniature width={420} height={295} scale={0.55}><FormFace /></Miniature> },
    },
    {
      title: "Dos botones, no tres",
      bad: { note: "«Guardar y crear otra» compite con guardar.", render: () => <Miniature width={420} height={295} scale={0.55}><FormFace foot={<><Button variant="outline">Cancelar</Button><Button variant="outline">Guardar y otra</Button><Button>Guardar nota</Button></>} /></Miniature> },
      good: { note: "Cancelar y la acción. Nada más que decidir.", render: () => <Miniature width={420} height={295} scale={0.55}><FormFace /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre los campos, Cancelar y el principal, sin salir de la ventana" },
    { key: "Enter", does: "en un campo de una línea, envía" },
    { key: "Escape", does: "cierra, salvo mientras se guarda" },
  ],
  checks: [
    { id: "verb", title: "El verbo en el botón", detail: "El mismo del título.", code: 'submitLabel="Guardar nota"' },
    { id: "clean", title: "Cerrar limpia", detail: "Al volver a abrir no queda lo de la vez pasada.", code: "onClose={() => { setOpen(false); setTexto(\"\"); }}" },
    { id: "pending", title: "No se envía dos veces", detail: "Pásale el estado de la mutación.", code: "pending={guardar.isPending}" },
    { id: "error", title: "Si falla, no se cierra", detail: "Cierra en `onSuccess`, nunca al tocar el botón.", code: "guardar.mutate(datos, { onSuccess: cerrar, onError: toastError })" },
  ],
  history: [{ date: "22 dic 2026", title: "En pantalla chica, «Cancelar» arriba y un botón abajo", body: "Ocupa la hoja completa y pregunta antes de perder lo escrito." }, { date: "18 dic 2026", title: "Llega `tone=\"danger\"`", body: "Devolver dinero, reabrir una nómina y rechazar una ausencia usan el mismo bloque, con el botón en rojo." }, { date: "18 dic 2026", title: "Nace FormDrawer", body: "Ocho formularios cortos de Clientes y Seguimiento dejan de repetir el pie, el envío y el bloqueo." }],
};

