/** Por debajo de este alto, el mes abierto deja menos de dos horas de agenda a la vista. */
const MIN_HEIGHT_WITH_MONTH = 740;

/** Al elegir un día el mes sigue abierto, salvo en una pantalla baja: allí se guarda para que se vea la agenda. */
export const keepsMonthOpen = (screenHeight: number): boolean => screenHeight >= MIN_HEIGHT_WITH_MONTH;
