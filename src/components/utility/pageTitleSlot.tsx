import * as React from "react"

/**
 * El hueco del título en la cabecera del marco, en pantalla chica.
 *
 * Por debajo de 1024 px el título de la página no se repite: sube a la cabecera, entero, y la pantalla empieza con su
 * contenido. El marco ofrece aquí su hueco y `PageHeader` lo llena; en ancho es `null` y el título se queda en la página.
 */
const PageTitleSlotContext = React.createContext<HTMLElement | null>(null)

export const PageTitleSlotProvider = PageTitleSlotContext.Provider

export const usePageTitleHost = (): HTMLElement | null => React.useContext(PageTitleSlotContext)
