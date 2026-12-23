import * as React from "react";

/**
 * Este ajuste solo se consulta. El `fieldset` apagado de la página no alcanza al botón redondo ni al «⋯» del
 * teléfono, que se pintan fuera de él: quien los monta mira aquí antes.
 */
export const SettingsReadOnlyContext = React.createContext(false);
