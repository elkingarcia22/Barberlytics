import * as React from "react"
import { CharacterCount, Placeholder } from "@tiptap/extensions"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"

import { TextFormat } from "@/icons/glyphs/TextFormat"
import { useT } from "@/i18n"
import { normalizeLink, toRichHtml } from "@/lib/richText"
import { cn } from "@/lib/utils"
import { Toggle } from "@/components/ui/toggle"
import { richTextClass } from "./RichText"
import { RichTextToolbar, type RichTextTools } from "./RichTextToolbar"

/**
 * Un campo de texto con formato: títulos, negrita, listas y enlaces. Guarda HTML y solo el de su lista:
 * lo que se pega de Word o de una página llega limpio, sin colores ni scripts. El motor es Tiptap
 * (ProseMirror), que no trae diseño: todo lo que se ve es de Vaho.
 *
 * Con `toolbar="toggle"` se ve como un `Textarea` y la barra se abre con un botón: para donde el formato
 * es la excepción. Para texto que nunca lleva formato está `Textarea`.
 */
export interface RichTextEditorProps {
  /** El HTML guardado. Acepta texto plano de antes: respeta sus saltos de línea. */
  value: string
  /** Recibe el HTML en cada cambio, o la cadena vacía si no queda nada escrito. */
  onValueChange: (html: string) => void
  /** `always`: la barra siempre a la vista. `toggle`: escondida tras un botón. */
  toolbar?: "always" | "toggle"
  /** `basic`: negrita, cursiva, listas y enlace. `full` suma títulos, subrayado, cita, limpiar y deshacer. */
  tools?: RichTextTools
  placeholder?: string
  /** Tope de caracteres, sin contar el formato. Enseña cuántos van. */
  maxLength?: number
  disabled?: boolean
  /** Se lee y se copia, sin barra. */
  readOnly?: boolean
  onBlur?: () => void
  className?: string
  /** Lo pone `Field` para enlazar su etiqueta. */
  id?: string
  /** El nombre del campo cuando no va dentro de un `Field`. */
  "aria-label"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  "aria-describedby"?: string
  "data-testid"?: string
}

const PLACEHOLDER_CLASS =
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]"

const EDITABLE_CLASS = cn("min-h-24 px-3.5 py-3 text-field text-foreground outline-none lg:text-ui", richTextClass, PLACEHOLDER_CLASS)

/** El motor fija el tope al crearse: si `maxLength` cambia, se vuelve a crear. */
export function RichTextEditor(props: RichTextEditorProps) {
  return <RichTextField key={props.maxLength ?? "libre"} {...props} />
}

function RichTextField({
  value,
  onValueChange,
  toolbar = "always",
  tools = "full",
  placeholder,
  maxLength,
  disabled = false,
  readOnly = false,
  onBlur,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "data-testid": testId,
}: RichTextEditorProps) {
  const t = useT()
  const barId = React.useId()
  const [isOpen, setIsOpen] = React.useState(false)
  const labelId = id && `${id}-label`
  const editable = !disabled && !readOnly
  // Lo último que salió de aquí: si vuelve igual por `value`, no se toca el texto ni el cursor.
  const emitted = React.useRef(value)

  const extensions = React.useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => /^[/#]/.test(url) || normalizeLink(url) !== null },
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      CharacterCount.configure({ limit: maxLength }),
    ],
    [maxLength, placeholder]
  )
  const editorProps = React.useMemo(() => {
    const attributes: Record<string, string> = { role: "textbox", "aria-multiline": "true", class: EDITABLE_CLASS }
    if (id) attributes.id = id
    if (ariaLabel) attributes["aria-label"] = ariaLabel
    else if (labelId) attributes["aria-labelledby"] = labelId
    if (ariaInvalid) attributes["aria-invalid"] = String(ariaInvalid)
    if (ariaDescribedBy) attributes["aria-describedby"] = ariaDescribedBy
    if (disabled) attributes["aria-disabled"] = "true"
    if (readOnly) attributes["aria-readonly"] = "true"
    if (testId) attributes["data-testid"] = testId
    return { attributes }
  }, [id, ariaLabel, labelId, ariaInvalid, ariaDescribedBy, disabled, readOnly, testId])

  const editor = useEditor({
    extensions,
    content: toRichHtml(value),
    editable,
    editorProps,
    onUpdate: ({ editor: current }) => {
      const html = current.isEmpty ? "" : current.getHTML()
      emitted.current = html
      onValueChange(html)
    },
    onBlur: () => onBlur?.(),
  })

  React.useEffect(() => {
    if (value === emitted.current) return
    emitted.current = value
    editor.commands.setContent(toRichHtml(value), { emitUpdate: false })
  }, [editor, value])

  React.useEffect(() => {
    if (editor.isEditable !== editable) editor.setEditable(editable, false)
  }, [editor, editable])

  // Un `label` solo enlaza con campos nativos: aquí se le da el nombre y el clic a mano.
  React.useEffect(() => {
    const label = id ? document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(id)}"]`) : null
    if (!label) return
    label.id = `${id}-label`
    const focus = () => editor.commands.focus()
    label.addEventListener("click", focus)
    return () => label.removeEventListener("click", focus)
  }, [editor, id])

  // Se cuenta del texto, igual que el tope: el contador del motor aún no existe en el primer render.
  const count = useEditorState({ editor, selector: ({ editor: current }) => current.state.doc.textBetween(0, current.state.doc.content.size, undefined, " ").length })
  const canToggle = editable && toolbar === "toggle"
  const hasBar = editable && (toolbar === "always" || isOpen)

  return (
    <div
      data-slot="rich-text-editor"
      data-invalid={ariaInvalid ? true : undefined}
      className={cn(
        "w-full overflow-hidden rounded-md border border-input bg-surface transition dark:bg-muted",
        "has-[.ProseMirror-focused]:border-primary has-[.ProseMirror-focused]:ring-2 has-[.ProseMirror-focused]:ring-primary/30",
        "data-[invalid=true]:border-destructive data-[invalid=true]:ring-2 data-[invalid=true]:ring-destructive/20",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      {hasBar && <RichTextToolbar id={barId} editor={editor} tools={tools} />}
      <EditorContent editor={editor} className="max-h-96 overflow-y-auto" />
      {(canToggle || maxLength !== undefined) && (
        <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5">
          {canToggle && (
            <Toggle size="sm" pressed={isOpen} onPressedChange={setIsOpen} onMouseDown={(event) => event.preventDefault()} aria-expanded={isOpen} aria-controls={isOpen ? barId : undefined}>
              <TextFormat />
              {t(isOpen ? "forms.rich.hide" : "forms.rich.show")}
            </Toggle>
          )}
          {maxLength !== undefined && (
            <span className="ml-auto px-2 text-xs tabular-nums text-text-muted">{t("forms.rich.count", { n: count, max: maxLength })}</span>
          )}
        </div>
      )}
    </div>
  )
}
