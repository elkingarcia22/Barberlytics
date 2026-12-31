import * as React from "react";
import { Field, RichText, RichTextEditor, type RichTextEditorProps } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { DocVisual } from "../../types";

/** Los bloques visuales de RichTextEditor, con los textos largos que escribe una barbería. */

export const POLICY_HTML =
  "<h2>Cancelaciones</h2><p>Avisa con <strong>3 horas</strong> de antelación. Si cancelas más tarde:</p><ul><li><p>Se cobra el 10 % del servicio.</p></li><li><p>Pierdes el anticipo.</p></li></ul>";
const NOTE_HTML = "<p>Llega <strong>10 minutos antes</strong> si es tu primera visita.</p>";

type EditorDemoProps = Omit<RichTextEditorProps, "value" | "onValueChange"> & { start?: string };

/** El editor con su propio estado: así cada muestra se puede escribir. */
export function EditorDemo({ start = "", ...props }: EditorDemoProps) {
  const [value, setValue] = React.useState(start);
  return <RichTextEditor {...props} value={value} onValueChange={setValue} />;
}

function PolicyScene() {
  const [draft, setDraft] = React.useState(POLICY_HTML);
  const [saved, setSaved] = React.useState(POLICY_HTML);
  return (
    <div className="grid w-full gap-4 rounded-3xl border border-border/60 bg-surface p-5 shadow-premium lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <Field label="Política de la barbería">
          <RichTextEditor value={draft} onValueChange={setDraft} />
        </Field>
        <Button className="self-end" disabled={draft === saved || !draft} onClick={() => setSaved(draft)}>
          Guardar política
        </Button>
      </div>
      <div className="rounded-lg bg-surface-subtle p-4">
        <p className="mb-2 text-sm font-semibold text-text-primary">Así la lee el cliente</p>
        <RichText html={saved} />
      </div>
    </div>
  );
}

const WALL = "Cancelaciones. Avisa con 3 horas de antelación. Si cancelas más tarde se cobra el 10 % del servicio y pierdes el anticipo. Puedes cancelar en línea hasta 5 veces; después, llámanos.";

export const richTextEditorVisual: DocVisual = {
  variants: {
    layout: "showcase",
    lead: "Cuánta barra se ve, según cuánto formato lleva el texto. Toca uno.",
    items: [
      { id: "always", label: "Barra siempre", note: "Para documentos: políticas, términos, avisos largos.", code: "<RichTextEditor value={html} onValueChange={setHtml} />", render: () => <Field label="Política de la barbería"><EditorDemo start={POLICY_HTML} /></Field> },
      { id: "toggle", label: "Barra escondida", note: "Se ve como un Textarea; «Dar formato» abre la barra. Para cuando el formato es la excepción.", code: '<RichTextEditor toolbar="toggle" value={html} onValueChange={setHtml} />', render: () => <Field label="Descripción del servicio"><EditorDemo toolbar="toggle" tools="basic" start={NOTE_HTML} /></Field> },
      { id: "basic", label: "Lo básico", note: "Negrita, cursiva, listas y enlace: textos de uno o dos párrafos.", code: '<RichTextEditor tools="basic" value={html} onValueChange={setHtml} />', render: () => <Field label="Indicaciones"><EditorDemo tools="basic" start={NOTE_HTML} /></Field> },
    ],
  },
  anatomy: {
    lead: "Un campo con la barra dentro de su borde: el texto y su formato son una sola pieza.",
    render: () => <div className="w-full max-w-xl"><EditorDemo start={POLICY_HTML} maxLength={400} aria-label="Política" /></div>,
    marks: [
      "La barra: una sola parada de Tab; por dentro se recorre con las flechas.",
      "El estilo del párrafo: texto, título o subtítulo.",
      "El texto, con el mismo aspecto que tendrá al leerlo con RichText.",
      "El contador, solo si hay maxLength.",
    ],
    parts: ['[data-slot="rich-text-editor"] [role="toolbar"]', '[data-slot="rich-text-editor"] [role="toolbar"] button[aria-haspopup="menu"]', '[data-slot="rich-text-editor"] [role="textbox"]', '[data-slot="rich-text-editor"] > div:last-child'],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <Field label="Política" className="max-w-md"><EditorDemo tools="basic" placeholder="Qué pasa si el cliente cancela tarde" /></Field> },
      { id: "filled", label: "Con texto", render: () => <Field label="Política" className="max-w-md"><EditorDemo tools="basic" start={NOTE_HTML} /></Field> },
      { id: "error", label: "Error", render: () => <Field label="Política" error="Escribe la política antes de publicar." className="max-w-md"><EditorDemo tools="basic" /></Field> },
      { id: "readonly", label: "Solo lectura", note: "Sin barra; se puede copiar.", render: () => <Field label="Política" className="max-w-md"><EditorDemo readOnly start={NOTE_HTML} /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Política" disabled className="max-w-md"><EditorDemo start={NOTE_HTML} /></Field> },
    ],
  },
  inAction: { lead: "Escribir la política de cancelación y ver al lado cómo la lee el cliente.", hint: "Cambia algo y guarda", render: () => <PolicyScene /> },
  keyboard: [
    { key: "Ctrl / ⌘ + B, I, U", does: "negrita, cursiva y subrayado, también con la barra escondida" },
    { key: "Ctrl / ⌘ + Z", does: "deshace; con Mayús, rehace" },
    { key: "- o 1. y espacio", does: "empieza una lista al principio de la línea" },
    { key: "Tab", does: "entra a la barra y luego al texto; dentro de una lista, mete el punto un nivel" },
    { key: "← / →", does: "recorre los botones de la barra" },
  ],
  checks: [
    { id: "read", title: "Se lee con RichText", detail: "Nunca con dangerouslySetInnerHTML: RichText limpia antes de pintar.", code: "<RichText html={policy} />" },
    { id: "server", title: "El servidor también limpia", detail: "El navegador se puede saltar: el backend aplica su propia lista de etiquetas.", code: "sanitizeHtml(html)" },
    { id: "empty", title: "Vacío es cadena vacía", detail: "Al borrar todo llega \"\", no «<p></p>»: valida igual que un Textarea.", code: 'value === ""' },
    { id: "label", title: "Con etiqueta", detail: "Dentro de Field o con aria-label: el lector dice qué se escribe.", code: '<Field label="Política">' },
  ],
  rules: [
    {
      title: "Lo largo, con estructura",
      bad: { note: "Una política en un solo bloque: nadie encuentra cuánto se cobra.", render: () => <Textarea className="w-[300px]" rows={6} defaultValue={WALL} aria-label="Política" /> },
      good: { note: "Título, negrita y lista: se encuentra de un vistazo.", render: () => <div className="w-[300px] rounded-md border border-border bg-surface p-4"><RichText html={POLICY_HTML} /></div> },
    },
    {
      title: "Para una nota, Textarea",
      bad: { note: "Una barra entera para «sin máquina en la nuca».", render: () => <div className="w-[300px]"><EditorDemo start="<p>Sin máquina en la nuca.</p>" aria-label="Nota" /></div> },
      good: { note: "Textarea: se escribe y ya.", render: () => <Textarea className="w-[300px]" rows={3} defaultValue="Sin máquina en la nuca." aria-label="Nota" /> },
    },
  ],
  history: [{ date: "28 dic 2026", title: "Nace el editor de texto", body: "Títulos, negrita, listas y enlaces, con la barra a la vista o escondida. `RichText` lee lo que se guarda. Se estrena en la política de Reservas online." }],
};
