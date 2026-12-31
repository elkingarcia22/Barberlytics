import { Field, RichText } from "@/components/forms";
import { defineEntry, definePlayground } from "../types";
import { EditorDemo, POLICY_HTML, richTextEditorVisual } from "./visuals/richTextVisuals";

const TOOLBARS = ["always", "toggle"] as const;
const TOOLS = ["full", "basic"] as const;

export const richTextEditorEntry = defineEntry({
  id: "rich-text-editor",
  name: "RichTextEditor",
  group: "forms",
  description:
    "Campo de texto con formato: títulos, negrita, listas y enlaces. La barra va siempre a la vista o escondida tras «Dar formato», y entonces se ve como un `Textarea`. Guarda HTML limpio, que se lee con `RichText`.",
  importPath: 'import { RichTextEditor, RichText } from "@/components/forms"',
  sourcePath: "src/components/forms/RichTextEditor.tsx",
  status: "beta",
  tags: ["form", "controlled", "a11y"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      toolbar: { type: "select", label: "Barra", options: TOOLBARS, default: "always" },
      tools: { type: "select", label: "Herramientas", options: TOOLS, default: "full" },
      counter: { type: "boolean", label: "Con tope de 400", default: false },
      readOnly: { type: "boolean", label: "Solo lectura", default: false },
      disabled: { type: "boolean", label: "Deshabilitado", default: false },
    },
    render: ({ toolbar, tools, counter, readOnly, disabled }) => (
      <div className="mx-auto w-full max-w-xl">
        <Field label="Política de la barbería" disabled={disabled}>
          <EditorDemo start={POLICY_HTML} toolbar={toolbar as (typeof TOOLBARS)[number]} tools={tools as (typeof TOOLS)[number]} maxLength={counter ? 400 : undefined} readOnly={readOnly} />
        </Field>
      </div>
    ),
    code: ({ toolbar, tools, counter, readOnly, disabled }) => {
      const attrs = [
        "value={html}",
        "onValueChange={setHtml}",
        toolbar !== "always" ? `toolbar="${toolbar}"` : "",
        tools !== "full" ? `tools="${tools}"` : "",
        counter ? "maxLength={400}" : "",
        readOnly ? "readOnly" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `const [html, setHtml] = React.useState("");

<Field label="Política de la barbería"${disabled ? " disabled" : ""}>
  <RichTextEditor ${attrs} />
</Field>`;
    },
  }),
  examples: [
    {
      id: "toggle",
      title: "Con la barra escondida",
      description: "Se ve como un campo corriente. Quien necesita formato lo abre; los atajos de teclado funcionan igual.",
      layout: "stretch",
      code: `<Field label="Descripción del servicio">
  <RichTextEditor toolbar="toggle" tools="basic" value={html} onValueChange={setHtml} />
</Field>`,
      render: () => (
        <Field label="Descripción del servicio" className="mx-auto max-w-xl">
          <EditorDemo toolbar="toggle" tools="basic" placeholder="Qué incluye y cuánto dura" />
        </Field>
      ),
    },
    {
      id: "read",
      title: "Leer lo guardado",
      description: "`RichText` pinta el HTML ya limpio. Con texto plano de antes respeta los saltos de línea: no hay que migrar nada.",
      layout: "stretch",
      code: `<RichText html={shop.policy} />`,
      render: () => <RichText html={POLICY_HTML} className="mx-auto w-full max-w-xl" />,
    },
    {
      id: "limit",
      title: "Con tope de caracteres",
      description: "Cuenta solo el texto, no las etiquetas. Al llegar al tope deja de escribir.",
      layout: "stretch",
      code: `<RichTextEditor maxLength={200} tools="basic" value={html} onValueChange={setHtml} />`,
      render: () => (
        <Field label="Aviso para los clientes" className="mx-auto max-w-xl">
          <EditorDemo maxLength={200} tools="basic" start="<p>El <strong>24 de diciembre</strong> cerramos a las 3 p. m.</p>" />
        </Field>
      ),
    },
  ],
  props: [
    { name: "value", type: "string", description: "El HTML guardado. También texto plano: cada línea se abre como un párrafo." },
    { name: "onValueChange", type: "(html: string) => void", description: "El HTML en cada cambio; `\"\"` si no queda nada escrito. Al abrir no se llama." },
    { name: "toolbar", type: '"always" | "toggle"', default: '"always"', description: "La barra siempre a la vista, o escondida tras «Dar formato»." },
    { name: "tools", type: '"basic" | "full"', default: '"full"', description: "`basic`: negrita, cursiva, listas y enlace. `full` suma títulos, subrayado, cita, quitar formato, deshacer y rehacer." },
    { name: "placeholder", type: "string", description: "Texto de ayuda mientras está vacío." },
    { name: "maxLength", type: "number", description: "Tope de caracteres sin contar el formato. Enseña el contador." },
    { name: "disabled / readOnly", type: "boolean", default: "false", description: "Los dos esconden la barra. `readOnly` deja leer y copiar; `disabled` apaga el campo." },
    { name: "onBlur", type: "() => void", description: "Al salir del texto: para validar entonces." },
    { name: "className", type: "string", description: "Ancho y márgenes del campo." },
    { name: "id / aria-label / aria-invalid / aria-describedby", type: "string", description: "Los pone `Field`. Sin él, `aria-label` es obligatorio." },
    { name: "data-testid", type: "string", description: "Queda en el área de texto, para las pruebas." },
    { name: "RichText.html", type: "string", description: "Lo guardado por el editor, o texto plano. Se limpia antes de pintarse." },
    { name: "RichText.className", type: "string", description: "Ancho y márgenes. También acepta los demás atributos de un `div`." },
  ],
  choose: {
    when: ["Un texto largo que alguien va a leer con estructura: política, términos, avisos.", "Un campo que casi siempre es corriente pero a veces pide una lista o un enlace: `toolbar=\"toggle\"`."],
    instead: [
      { need: "Es una nota o un comentario sin formato", use: "textarea" },
      { need: "Es una sola línea", use: "input" },
      { need: "Es un mensaje a la IA", use: "chat-composer" },
    ],
    pitfalls: [
      "Sale HTML: en un SMS, un WhatsApp o un CSV se verían las etiquetas. Ahí va `Textarea`.",
      "Lo que el editor no conoce —tablas, imágenes, colores, alineación— se pierde al abrir y guardar un HTML hecho en otra parte.",
      "Un texto guardado más largo que `maxLength` se recorta al abrirlo.",
    ],
  },
  guidelines: {
    do: ["Lee lo guardado con `RichText`, que limpia el HTML antes de pintarlo.", "Limpia también en el servidor: el navegador se puede saltar.", "Elige `basic` si el texto cabe en dos párrafos."],
    dont: ["No lo pongas en todos los campos largos: la barra pesa y promete un formato que quizá nadie enseña."],
  },
  visual: richTextEditorVisual,
  related: ["textarea", "field", "toggle", "form-section"],
});
