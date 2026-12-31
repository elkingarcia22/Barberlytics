import * as React from "react";

/**
 * Este ajuste solo se consulta. El `fieldset` apagado de la página no alcanza a la fila de acciones del
 * teléfono, que se pinta fuera de él: quien la llena mira aquí antes.
 */
export const SettingsReadOnlyContext = React.createContext(false);
