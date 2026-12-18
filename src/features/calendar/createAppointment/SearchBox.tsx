import { SearchField } from "@/components/search";

/** El buscador de «Crear cita» con la cara de la reserva: el SearchField del sistema, a todo lo ancho. */
export function SearchBox({ value, onChange, placeholder, autoFocus, testId }: { value: string; onChange: (value: string) => void; placeholder: string; autoFocus?: boolean; testId?: string }) {
  return <SearchField value={value} onChange={onChange} placeholder={placeholder} autoFocus={autoFocus} data-testid={testId} />;
}
