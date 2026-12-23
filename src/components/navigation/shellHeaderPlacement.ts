import * as React from "react"

/** Cierto dentro de la cabecera del marco en pantalla chica: ahí las migas son «Atrás» y el nombre de la pantalla. */
const CompactHeaderContext = React.createContext(false)

export const CompactHeaderProvider = CompactHeaderContext.Provider

export const useInCompactHeader = (): boolean => React.useContext(CompactHeaderContext)
