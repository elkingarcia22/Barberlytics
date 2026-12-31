/**
 * Vaho para usar dentro de una app que ya tiene sus estilos (Bootstrap, MUI). Se construye con
 * `npm run build:embedded` y se cuenta en `docs/INTEGRACION.md`.
 */
// Aquí y no solo en `../index`: al reexportarlo, el empaquetador se queda con las piezas y suelta su hoja.
import "../styles/globals.css";

export * from "../index";
export { VahoEmbedded, type VahoEmbeddedProps } from "./VahoEmbedded";
export { useHostMode } from "./useHostMode";
export { BARBERLYTICS_PRESET, BARBERLYTICS_ACCENT, accentStyle } from "./barberlyticsPreset";
