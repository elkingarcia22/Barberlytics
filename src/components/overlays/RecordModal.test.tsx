import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test } from "vitest"
import { RecordModal } from "./RecordModal"

const PEOPLE: Readonly<Record<string, string>> = { a: "Andrés Gil", b: "Bruno Díaz", c: "Camilo Ruiz" }
const IDS = Object.keys(PEOPLE)

function Harness({ initial = "a" as string | null }) {
  const [openId, setOpenId] = React.useState<string | null>(initial)
  return (
    <>
      <RecordModal ids={IDS} openId={openId} onOpenChange={setOpenId} title={openId ? PEOPLE[openId] : ""} prevLabel="Cliente anterior" nextLabel="Cliente siguiente" actions={<button type="button">Crear cita</button>}>
        <input aria-label="Nota" />
      </RecordModal>
      <output data-testid="open">{openId ?? "cerrado"}</output>
    </>
  )
}

describe("RecordModal", () => {
  test("las flechas pasan al registro siguiente y anterior y dicen en cuál va", async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.getByRole("heading", { name: "Andrés Gil" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cliente anterior" })).toBeDisabled()
    // Act
    await user.click(screen.getByRole("button", { name: "Cliente siguiente" }))
    // Assert
    expect(screen.getByRole("heading", { name: "Bruno Díaz" })).toBeInTheDocument()
    expect(screen.getByTestId("record-modal-nav")).toHaveTextContent("2 de 3")
    await user.click(screen.getByRole("button", { name: "Cliente anterior" }))
    expect(screen.getByTestId("open")).toHaveTextContent("a")
  })

  test("← → del teclado recorren la lista, pero no mientras se escribe en un campo", async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Harness />)
    // Act
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
    // Assert: se queda en el último
    expect(screen.getByTestId("open")).toHaveTextContent("c")
    expect(screen.getByRole("button", { name: "Cliente siguiente" })).toBeDisabled()
    await user.click(screen.getByRole("textbox", { name: "Nota" }))
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByTestId("open")).toHaveTextContent("c")
  })

  test("las acciones van en la cabecera y la X cierra con null", async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.getByRole("button", { name: "Crear cita" })).toBeInTheDocument()
    // Act
    await user.click(screen.getByRole("button", { name: "Cerrar" }))
    // Assert
    expect(screen.getByTestId("open")).toHaveTextContent("cerrado")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
