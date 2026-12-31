/**
 * El aviso de un control que puede quedar vacío. Vacío es siempre `null`, y solo lo entrega quien pone `clearable`:
 * sin él, la pantalla recibe el valor y no tiene que comprobar nada.
 */
export type ClearableChange<T> = { clearable?: false; onValueChange: (value: T) => void } | { clearable: true; onValueChange: (value: T | null) => void };
