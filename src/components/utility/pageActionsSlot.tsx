import * as React from "react"

/**
 * El hueco de acciones de la cabecera de la página.
 *
 * Cuando quien mira prefiere las acciones «en pantalla» y no en la barra
 * flotante, una pantalla tiene que poder llevar las suyas a la cabecera aunque
 * no sea ella quien la pinta (la lista de Clientes calcula sus acciones dentro
 * de la tabla, pero su cabecera la monta el módulo). `PageHeader` deja aquí su
 * hueco y `ScreenActions` lo llena, igual que la barra usa el hueco del marco.
 */
interface PageActionsSlotValue {
  host: HTMLElement | null
  setHost: React.Dispatch<React.SetStateAction<HTMLElement | null>>
}

const PageActionsSlotContext = React.createContext<PageActionsSlotValue | null>(null)

export function PageActionsSlotProvider({ children }: { children: React.ReactNode }) {
  const [host, setHost] = React.useState<HTMLElement | null>(null)
  const value = React.useMemo(() => ({ host, setHost }), [host])
  return <PageActionsSlotContext.Provider value={value}>{children}</PageActionsSlotContext.Provider>
}

/** El hueco de la cabecera montada ahora, o `null` si la pantalla no tiene `PageHeader`. */
export function usePageActionsHost(): HTMLElement | null {
  return React.useContext(PageActionsSlotContext)?.host ?? null
}

/** El ref que `PageHeader` pone en su hueco: se registra al montarse y se suelta al irse. */
export function usePageActionsRef(): React.RefCallback<HTMLElement> | undefined {
  const slot = React.useContext(PageActionsSlotContext)
  const setHost = slot?.setHost
  return React.useMemo(
    () =>
      setHost
        ? (element: HTMLElement | null) => {
            if (!element) return
            setHost(element)
            return () => setHost((current) => (current === element ? null : current))
          }
        : undefined,
    [setHost]
  )
}
