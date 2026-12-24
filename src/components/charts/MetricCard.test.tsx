import { describe, expect, test, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MetricCard } from "./MetricCard"
import { DELTA_FLAT_THRESHOLD, DeltaPill } from "./DeltaPill"

/** Las clases de la píldora que envuelve al texto `text`. */
function pillClasses(text: string): string {
  return screen.getByText(text).parentElement?.className ?? ""
}

describe("MetricCard", () => {
  test("el valor siempre se lee como texto, con gráfico o sin él", () => {
    render(
      <MetricCard
        label="Avance promedio"
        value="72 %"
        caption="Sobre 8 ciclos"
        chart={<div data-testid="grafico" />}
      />
    )

    expect(screen.getByText("72 %")).toBeTruthy()
    expect(screen.getByText("Sobre 8 ciclos")).toBeTruthy()
    expect(screen.getByTestId("grafico")).toBeTruthy()
  })

  test("formatea un valor numérico en es-ES y deja pasar cualquier nodo", () => {
    const { rerender } = render(<MetricCard label="Clientes" value={1740.5} />)
    expect(screen.getByText("1740,5")).toBeTruthy()

    rerender(<MetricCard label="Clientes" value={<em>sin dato</em>} />)
    expect(screen.getByText("sin dato").tagName).toBe("EM")
  })

  test("la variación llega como píldora con su texto y su tono", () => {
    render(<MetricCard label="Ocupación" value="72 %" delta={3.2} deltaLabel="+3,2 pp" />)

    const pill = screen.getByText("+3,2 pp").parentElement
    expect(pill?.className).toContain("text-primary")
  })

  test("deltaTone gana al signo para las métricas invertidas", () => {
    render(<MetricCard label="Inasistencias" value="4,8 %" delta={1.7} deltaTone="negative" />)

    const pill = screen.getByText("+1,7").parentElement
    expect(pill?.className).toContain("text-status-negative")
  })

  test("sin delta no se dibuja ninguna píldora", () => {
    render(<MetricCard label="Citas del mes" value={214} />)
    expect(screen.queryByText(/^[+-]/)).toBeNull()
  })

  test("hint monta un disparador accesible con el tooltip", () => {
    render(<MetricCard label="Avance promedio" value="72 %" hint="Promedio de los ciclos iniciados." />)
    expect(screen.getByRole("button", { name: "Qué mide Avance promedio" })).toBeTruthy()
  })

  test("en una tarjeta que se abre, tocar la «i» con el dedo cuenta qué mide y no abre el detalle", () => {
    const onOpen = vi.fn()
    render(<MetricCard label="Por atender" value="12" hint="Reseñas sin responder." onOpen={onOpen} />)
    const info = screen.getByRole("button", { name: "Qué mide Por atender" })
    fireEvent.pointerDown(info, { pointerType: "touch" })
    fireEvent.click(info)
    expect(screen.getByRole("tooltip")).toHaveTextContent("Reseñas sin responder.")
    expect(onOpen).not.toHaveBeenCalled()
  })

  /**
   * Regresión de maquetación: el gráfico a sangre tiene que quedar FUERA del
   * bloque con relleno, o el borde inferior de la tarjeta lo deja flotando a
   * 24 px del canto en vez de apoyado en él.
   */
  test("chartPlacement mueve el gráfico dentro o fuera del bloque con relleno", () => {
    const chart = <div data-testid="grafico" />

    const { rerender } = render(<MetricCard label="Cumplimiento" value="72 %" chart={chart} />)
    const inside = screen.getByTestId("grafico").closest(".p-card")
    expect(inside).not.toBeNull()

    rerender(<MetricCard label="Cumplimiento" value="72 %" chart={chart} chartPlacement="bottom" />)
    expect(screen.getByTestId("grafico").closest(".p-card")).toBeNull()
    expect(screen.getByTestId("grafico").closest(".px-card")).toBeNull()
  })
})

describe("DeltaPill", () => {
  test.each([
    [3.2, "text-primary"],
    [-2.4, "text-status-negative"],
    [0.2, "text-text-secondary"],
    [-0.4, "text-text-secondary"],
    [0, "text-text-secondary"],
  ] as const)("%s se pinta con el tono que le toca", (value, expected) => {
    render(<DeltaPill value={value} label="delta" />)
    expect(pillClasses("delta")).toContain(expected)
  })

  /**
   * El umbral vive dentro del componente: un +0,2 pp de ruido estadístico se
   * pintaba en verde con flecha arriba y se leía como una mejora real.
   */
  test("el umbral deja plano cualquier ruido por debajo de medio punto", () => {
    expect(DELTA_FLAT_THRESHOLD).toBe(0.5)

    const { rerender } = render(<DeltaPill value={DELTA_FLAT_THRESHOLD} label="justo" />)
    expect(pillClasses("justo")).toContain("text-text-secondary")

    rerender(<DeltaPill value={DELTA_FLAT_THRESHOLD + 0.1} label="justo" />)
    expect(pillClasses("justo")).toContain("text-primary")
  })

  test("la dirección se puede forzar sin tocar el tono", () => {
    const { container } = render(<DeltaPill value={3.2} direction="flat" label="+3,2 pp" />)
    expect(pillClasses("+3,2 pp")).toContain("text-primary")
    expect(container.querySelectorAll("svg").length).toBe(1)
  })

  test("sin label formatea el número en es-ES con signo explícito", () => {
    const { rerender } = render(<DeltaPill value={3.25} />)
    expect(screen.getByText("+3,3")).toBeTruthy()

    rerender(<DeltaPill value={-1.4} />)
    expect(screen.getByText("-1,4")).toBeTruthy()

    rerender(<DeltaPill value={0} />)
    expect(screen.getByText("0")).toBeTruthy()
  })

  test("showIcon a false deja solo el texto", () => {
    const { container, rerender } = render(<DeltaPill value={3.2} />)
    expect(container.querySelectorAll("svg").length).toBe(1)

    rerender(<DeltaPill value={3.2} showIcon={false} />)
    expect(container.querySelectorAll("svg").length).toBe(0)
  })
})
