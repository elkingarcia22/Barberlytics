import * as React from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import { Toolbar } from "radix-ui"

import { Bold } from "@/icons/glyphs/Bold"
import { ChevronDown } from "@/icons/glyphs/ChevronDown"
import { Italic } from "@/icons/glyphs/Italic"
import { Link2 } from "@/icons/glyphs/Link2"
import { List } from "@/icons/glyphs/List"
import { ListOrdered } from "@/icons/glyphs/ListOrdered"
import { Quote } from "@/icons/glyphs/Quote"
import { Redo2 } from "@/icons/glyphs/Redo2"
import { RemoveFormatting } from "@/icons/glyphs/RemoveFormatting"
import { Underline } from "@/icons/glyphs/Underline"
import { Undo2 } from "@/icons/glyphs/Undo2"
import { useT } from "@/i18n"
import { normalizeLink } from "@/lib/richText"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Toggle } from "@/components/ui/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export type RichTextTools = "basic" | "full"

type BlockStyle = "paragraph" | "title" | "subtitle"

/** En el teléfono, una sola fila que se desliza, con botones de 44 px que no se pisan entre sí. */
const TOUCH_BAR = "no-scrollbar max-lg:overflow-x-auto max-lg:[&>*]:shrink-0 pointer-coarse:[&_button]:h-11 pointer-coarse:[&_button]:min-w-11"

/** Que el clic en la barra no le quite el foco ni la selección al texto. */
const keepSelection = (event: React.MouseEvent) => event.preventDefault()

/** El nombre de cada botón al pasar por encima. Va en un `span`: el globo pisaría el `data-state` del `Toggle`. */
function Hint({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">{children}</span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

interface ToolProps {
  label: string
  icon: React.ReactNode
  pressed: boolean
  disabled?: boolean
  onRun: () => void
}

function Tool({ label, icon, pressed, disabled, onRun }: ToolProps) {
  return (
    <Hint label={label}>
      <Toolbar.Button asChild disabled={disabled}>
        <Toggle aria-label={label} pressed={pressed} onPressedChange={onRun} onMouseDown={keepSelection}>
          {icon}
        </Toggle>
      </Toolbar.Button>
    </Hint>
  )
}

function ActionTool({ label, icon, disabled, onRun }: Omit<ToolProps, "pressed">) {
  return (
    <Hint label={label}>
      <Toolbar.Button asChild disabled={disabled}>
        <Button type="button" variant="ghost" size="icon" aria-label={label} onClick={onRun} onMouseDown={keepSelection}>
          {icon}
        </Button>
      </Toolbar.Button>
    </Hint>
  )
}

const Divider = () => <Toolbar.Separator className="mx-1 h-5 w-px shrink-0 bg-border" />

function StyleTool({ editor, value }: { editor: Editor; value: BlockStyle }) {
  const t = useT()
  const names: Record<BlockStyle, string> = { paragraph: t("forms.rich.paragraph"), title: t("forms.rich.title"), subtitle: t("forms.rich.subtitle") }
  const pick = (style: string) => {
    if (style === "title") editor.chain().setHeading({ level: 2 }).run()
    else if (style === "subtitle") editor.chain().setHeading({ level: 3 }).run()
    else editor.chain().setParagraph().run()
  }
  return (
    <DropdownMenu>
      <Toolbar.Button asChild>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" className="min-w-24 justify-between" aria-label={`${t("forms.rich.blockStyle")}: ${names[value]}`}>
            {names[value]}
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
      </Toolbar.Button>
      <DropdownMenuContent
        align="start"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          editor.commands.focus()
        }}
      >
        <DropdownMenuRadioGroup value={value} onValueChange={pick}>
          {(["paragraph", "title", "subtitle"] as const).map((style) => (
            <DropdownMenuRadioItem key={style} value={style}>
              {names[style]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function LinkTool({ editor, active }: { editor: Editor; active: boolean }) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const [url, setUrl] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)
  const errorId = React.useId()

  const change = (next: boolean) => {
    if (next) {
      setUrl(String(editor.getAttributes("link").href ?? ""))
      setInvalid(false)
    }
    setOpen(next)
  }
  const apply = () => {
    const href = normalizeLink(url)
    if (!href) return setInvalid(true)
    const chain = editor.chain().extendMarkRange("link")
    // Sin nada seleccionado no hay a qué ponerle el enlace: se escribe la dirección como texto.
    if (editor.state.selection.empty && !active) chain.insertContent({ type: "text", text: url.trim(), marks: [{ type: "link", attrs: { href } }] }).run()
    else chain.setLink({ href }).run()
    setOpen(false)
  }
  const remove = () => {
    editor.chain().extendMarkRange("link").unsetLink().run()
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={change}>
      <Hint label={t("forms.rich.link")}>
        <Toolbar.Button asChild>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label={t("forms.rich.link")} aria-pressed={active} className={active ? "bg-primary/10 text-primary" : undefined}>
              <Link2 />
            </Button>
          </PopoverTrigger>
        </Toolbar.Button>
      </Hint>
      <PopoverContent
        align="start"
        aria-label={t("forms.rich.link")}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          editor.commands.focus()
        }}
      >
        <div className="flex flex-col gap-3">
          <Input
            value={url}
            onChange={(event) => {
              setUrl(event.target.value)
              setInvalid(false)
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return
              // El globo cuelga del formulario que tiene el editor: Intro pone el enlace, no lo envía.
              event.preventDefault()
              apply()
            }}
            inputMode="url"
            autoCapitalize="none"
            autoComplete="off"
            placeholder="https://"
            aria-label={t("forms.rich.linkUrl")}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
          />
          {invalid && (
            <p id={errorId} role="alert" className="text-xs font-medium text-status-negative">
              {t("forms.rich.linkInvalid")}
            </p>
          )}
          <div className="flex justify-end gap-2">
            {active && (
              <Button type="button" variant="outline" size="sm" onClick={remove}>
                {t("forms.rich.linkRemove")}
              </Button>
            )}
            <Button type="button" size="sm" onClick={apply}>
              {t("forms.rich.linkApply")}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** La barra de `RichTextEditor`: una sola parada de tabulación; por dentro se recorre con las flechas. */
export function RichTextToolbar({ editor, tools, id }: { editor: Editor; tools: RichTextTools; id: string }) {
  const t = useT()
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      style: (current.isActive("heading", { level: 3 }) || current.isActive("heading", { level: 4 }) ? "subtitle" : current.isActive("heading") ? "title" : "paragraph") as BlockStyle,
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      bullets: current.isActive("bulletList"),
      numbers: current.isActive("orderedList"),
      quote: current.isActive("blockquote"),
      link: current.isActive("link"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  })
  const run = () => editor.chain().focus()
  const full = tools === "full"

  return (
    <Toolbar.Root id={id} aria-label={t("forms.rich.bar")} className={cn("flex items-center gap-0.5 border-b border-border/60 p-1.5 lg:flex-wrap", TOUCH_BAR)}>
      {full && (
        <>
          <StyleTool editor={editor} value={state.style} />
          <Divider />
        </>
      )}
      <Tool label={t("forms.rich.bold")} icon={<Bold />} pressed={state.bold} onRun={() => run().toggleBold().run()} />
      <Tool label={t("forms.rich.italic")} icon={<Italic />} pressed={state.italic} onRun={() => run().toggleItalic().run()} />
      {full && <Tool label={t("forms.rich.underline")} icon={<Underline />} pressed={state.underline} onRun={() => run().toggleUnderline().run()} />}
      <Divider />
      <Tool label={t("forms.rich.bullets")} icon={<List />} pressed={state.bullets} onRun={() => run().toggleBulletList().run()} />
      <Tool label={t("forms.rich.numbers")} icon={<ListOrdered />} pressed={state.numbers} onRun={() => run().toggleOrderedList().run()} />
      {full && <Tool label={t("forms.rich.quote")} icon={<Quote />} pressed={state.quote} onRun={() => run().toggleBlockquote().run()} />}
      <Divider />
      <LinkTool editor={editor} active={state.link} />
      {full && (
        <>
          <ActionTool label={t("forms.rich.clear")} icon={<RemoveFormatting />} onRun={() => run().unsetAllMarks().clearNodes().run()} />
          <Divider />
          <ActionTool label={t("forms.rich.undo")} icon={<Undo2 />} disabled={!state.canUndo} onRun={() => run().undo().run()} />
          <ActionTool label={t("forms.rich.redo")} icon={<Redo2 />} disabled={!state.canRedo} onRun={() => run().redo().run()} />
        </>
      )}
    </Toolbar.Root>
  )
}
