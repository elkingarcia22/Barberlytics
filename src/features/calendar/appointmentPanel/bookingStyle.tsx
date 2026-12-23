/**
 * Las piezas del panel de la cita viven ahora en el sistema (`@/components/panel`) para que la ficha del cliente y el
 * calendario se lean igual; este archivo las reexporta para que los imports del calendario no cambien.
 */
export { InlineList, NavRow, NavRowLink, PanelField, PanelQuestion, type PanelFieldProps } from "@/components/panel";
export { PanelSubpage } from "../compact/AgendaWindow";
