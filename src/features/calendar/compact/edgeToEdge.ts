/**
 * Deshace el margen del marco (AdminShell) para que la rejilla llegue a los bordes y al final de la pantalla: en un
 * teléfono, 32 px de margen y una caja eran una hora de agenda. El hueco del botón redondo lo pone la rejilla por
 * dentro (`edgeToEdge` de ResourceDayGrid).
 */
export const EDGE_TO_EDGE = "-mx-4 -mb-[calc(1.5rem+var(--rail-clearance))] sm:-mx-6";
