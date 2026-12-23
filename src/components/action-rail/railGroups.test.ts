import { describe, expect, it } from "vitest"
import { railActionGroups, type RailGroupedAction } from "./railGroups"

const action = (label: string, extra: Partial<RailGroupedAction> = {}): RailGroupedAction => ({ label, scope: ["screen"], ...extra })
const read = (actions: readonly RailGroupedAction[]) => railActionGroups(actions).map(({ id, actions: own }) => [id, own.map(({ label }) => label)])

describe("railActionGroups", () => {
  it("ordena la hoja: ver, hacer, ajustes y lo peligroso al final; la principal no entra", () => {
    expect(
      read([
        action("Crear", { primary: true }),
        action("Borrar todo", { tone: "danger" }),
        action("Reglas", { group: "settings" }),
        action("Exportar"),
        action("Sin confirmar", { filter: true }),
      ])
    ).toEqual([
      ["view", ["Sin confirmar"]],
      ["do", ["Exportar"]],
      ["settings", ["Reglas"]],
      ["danger", ["Borrar todo"]],
    ])
  })

  it("solo con la principal no hay nada que abrir", () => {
    expect(read([action("Crear", { primary: true })])).toEqual([])
  })
})
