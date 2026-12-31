import * as React from "react"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LocaleProvider } from "@/i18n"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Field } from "./Field"
import { RichText } from "./RichText"
import { RichTextEditor, type RichTextEditorProps } from "./RichTextEditor"

// jsdom no mide texto y ProseMirror lo pide al mover el cursor.
beforeAll(() => {
  const rects = () => [] as unknown as DOMRectList
  Range.prototype.getClientRects = rects
  Range.prototype.getBoundingClientRect = () => new DOMRect()
  document.elementFromPoint = () => null
})

type Handle = HTMLElement & { editor: { commands: { selectAll: () => boolean; insertContent: (value: string) => boolean } } }

function Demo({ start = "", onChange, ...props }: Partial<RichTextEditorProps> & { start?: string; onChange?: (html: string) => void }) {
  const [value, setValue] = React.useState(start)
  return (
    <LocaleProvider defaultLocale="es">
      <TooltipProvider>
        <Field label="Política" error={props["aria-invalid"] ? "Falta la política" : undefined}>
          <RichTextEditor {...props} value={value} onValueChange={(html) => { setValue(html); onChange?.(html) }} />
        </Field>
        <button type="button" onClick={() => setValue("<p>Otra</p>")}>Reponer</button>
      </TooltipProvider>
    </LocaleProvider>
  )
}
const box = () => screen.getByRole<Handle>("textbox", { name: "Política" })
const selectAll = () => act(() => void box().editor.commands.selectAll())

describe("RichTextEditor", () => {
  it("toma el nombre de su Field y abre el texto plano de antes sin avisar de un cambio", () => {
    const onChange = vi.fn()
    render(<Demo start={"Avisa <<horas>> antes.\nGracias."} onChange={onChange} />)
    expect(box().querySelectorAll("p")).toHaveLength(2)
    expect(box()).toHaveTextContent("Avisa <<horas>> antes.")
    expect(onChange).not.toHaveBeenCalled()
  })

  it("pone y quita negrita, y el botón dice si está puesta", async () => {
    const onChange = vi.fn()
    render(<Demo start="<p>Hola</p>" onChange={onChange} />)
    selectAll()
    await userEvent.click(screen.getByRole("button", { name: "Negrita" }))
    expect(onChange).toHaveBeenLastCalledWith("<p><strong>Hola</strong></p>")
    await waitFor(() => expect(screen.getByRole("button", { name: "Negrita" })).toHaveAttribute("aria-pressed", "true"))
    expect(screen.getByRole("button", { name: "Negrita" })).toHaveAttribute("data-state", "on")
    await userEvent.click(screen.getByRole("button", { name: "Negrita" }))
    expect(onChange).toHaveBeenLastCalledWith("<p>Hola</p>")
  })

  it("cambia el párrafo a título desde el menú", async () => {
    const onChange = vi.fn()
    render(<Demo start="<p>Hola</p>" onChange={onChange} />)
    await userEvent.click(screen.getByRole("button", { name: "Estilo del párrafo: Texto" }))
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Título" }))
    expect(onChange).toHaveBeenLastCalledWith(expect.stringContaining("<h2>Hola</h2>"))
  })

  it("rechaza un enlace que no sirve y completa el que sí, sin enviar el formulario", async () => {
    const onChange = vi.fn()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(<form onSubmit={onSubmit}><Demo start="<p>Hola</p>" onChange={onChange} /></form>)
    selectAll()
    await userEvent.click(screen.getByRole("button", { name: "Enlace" }))
    const url = await screen.findByRole("textbox", { name: "Dirección del enlace" })
    await userEvent.type(url, "javascript:alert(1){Enter}")
    expect(screen.getByRole("alert")).toHaveTextContent("Escribe una dirección válida")
    await userEvent.clear(url)
    await userEvent.type(url, "barberia.com{Enter}")
    expect(onChange).toHaveBeenLastCalledWith(expect.stringContaining('href="https://barberia.com"'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("lo pegado llega limpio y borrar todo deja la cadena vacía", () => {
    const onChange = vi.fn()
    render(<Demo onChange={onChange} />)
    act(() => void box().editor.commands.insertContent('<p style="color:red" onclick="x()">Hola <img src=x onerror="x()"><a href="javascript:x()">aquí</a></p><script>x()</script>'))
    expect(onChange.mock.lastCall?.[0]).not.toMatch(/style|onclick|<img|javascript|script/)
    act(() => void box().editor.commands.selectAll())
    act(() => void box().editor.commands.insertContent(""))
    expect(onChange.mock.lastCall?.[0]).not.toContain("style")
  })

  it("escondida, la barra se abre y se cierra con su botón", async () => {
    render(<Demo toolbar="toggle" tools="basic" />)
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Dar formato" }))
    expect(screen.getByRole("toolbar", { name: "Formato del texto" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Deshacer" })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Ocultar formato" }))
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument()
  })

  it("en modo estricto abre, cuenta y no pasa del tope", async () => {
    render(<React.StrictMode><Demo start="<p>Hola</p>" maxLength={6} /></React.StrictMode>)
    expect(screen.getByText("4 de 6 caracteres")).toBeInTheDocument()
    act(() => void box().editor.commands.insertContent("abcdef"))
    expect(box().textContent?.length).toBeLessThanOrEqual(6)
  })

  it("toma el valor que llega de fuera", async () => {
    render(<Demo start="<p>Hola</p>" />)
    await userEvent.click(screen.getByRole("button", { name: "Reponer" }))
    expect(box()).toHaveTextContent("Otra")
  })

  it("solo lectura y deshabilitado no llevan barra ni dejan escribir", () => {
    const { rerender } = render(<Demo start="<p>Hola</p>" readOnly />)
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument()
    expect(box()).toHaveAttribute("contenteditable", "false")
    rerender(<Demo start="<p>Hola</p>" disabled />)
    expect(box()).toHaveAttribute("aria-disabled", "true")
  })
})

describe("RichText", () => {
  it("pinta el formato sin lo peligroso", () => {
    const { container } = render(<RichText html={'<h2>Hola</h2><p onclick="x()">Uno<script>x()</script></p>'} />)
    expect(screen.getByRole("heading", { name: "Hola" })).toBeInTheDocument()
    expect(container.innerHTML).not.toMatch(/onclick|script/)
  })
})
