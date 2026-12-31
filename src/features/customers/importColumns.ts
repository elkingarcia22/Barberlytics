/**
 * Qué columna del archivo es cada dato: se adivina por el nombre de la cabecera (en español o
 * inglés, con o sin tildes) y quien importa lo puede corregir. Nombre y apellido en columnas
 * separadas se juntan.
 */

export const IMPORT_FIELDS = ["name", "firstName", "secondName", "lastName", "secondLastName", "phone", "email", "birthDate", "note"] as const;
export type ImportField = (typeof IMPORT_FIELDS)[number];
export type ColumnMap = Partial<Record<ImportField, number>>;

const SYNONYMS: Readonly<Record<ImportField, readonly string[]>> = {
  name: ["nombre completo", "nombre", "cliente", "full name", "name", "customer"],
  firstName: ["nombres", "primer nombre", "first name", "firstname"],
  secondName: ["segundo nombre", "middle name", "second name", "secondname"],
  lastName: ["apellido", "apellidos", "primer apellido", "last name", "lastname", "surname"],
  secondLastName: ["segundo apellido", "second last name", "secondlastname", "second surname"],
  phone: ["celular", "telefono", "teléfono", "movil", "móvil", "whatsapp", "phone", "mobile", "cell"],
  email: ["correo", "correo electronico", "email", "e-mail", "mail"],
  birthDate: ["cumpleaños", "cumpleanos", "fecha de nacimiento", "nacimiento", "birthday", "birth date", "birthdate", "dob"],
  note: ["notas", "nota", "observaciones", "comentarios", "notes", "note"],
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[_\-.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** La primera cabecera que coincide con cada dato; una columna no se asigna dos veces. */
export function guessColumns(header: readonly string[]): ColumnMap {
  const taken = new Set<number>();
  const map: ColumnMap = {};
  const cells = header.map(normalize);
  for (const field of ["firstName", "secondName", "lastName", "secondLastName", "phone", "email", "birthDate", "note", "name"] as const) {
    const index = cells.findIndex((cell, position) => !taken.has(position) && SYNONYMS[field].some((synonym) => cell === normalize(synonym)));
    if (index >= 0) {
      map[field] = index;
      taken.add(index);
    }
  }
  if (map.name === undefined) return map;
  // «Nombre» junto a «Apellido» es solo el nombre; con las dos partes ya puestas, el nombre completo sobra.
  if (map.lastName !== undefined) {
    const { name, ...rest } = map;
    return { ...rest, firstName: map.firstName ?? name };
  }
  return { ...map, firstName: undefined, secondName: undefined, secondLastName: undefined };
}

/** «15/03/1990», «1990-03-15» o «03/15/1990» (si el mes no cabe como día) → AAAA-MM-DD; vacío si no se entiende. */
export function toIsoDate(value: string): string {
  const raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const match = raw.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!match) return "";
  let [, a, b] = match;
  const year = match[3];
  if (Number(b) > 12 && Number(a) <= 12) [a, b] = [b, a];
  const day = a.padStart(2, "0");
  const month = b.padStart(2, "0");
  return Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= 31 ? `${year}-${month}-${day}` : "";
}

export interface ImportRow {
  name: string;
  phone: string;
  email: string;
  birthDate: string;
  note: string;
}

/** Una fila del archivo (sin la cabecera) con los datos del cliente. Un cumpleaños que no se entiende se deja como vino. */
export function rowFrom(row: readonly string[], map: ColumnMap): ImportRow {
  const at = (field: ImportField): string => (map[field] === undefined ? "" : (row[map[field] as number] ?? "").trim());
  const parts = [at("firstName"), at("secondName"), at("lastName"), at("secondLastName")];
  return {
    name: (at("name") || parts.filter(Boolean).join(" ")).replace(/\s+/g, " "),
    phone: at("phone"),
    email: at("email").toLowerCase(),
    birthDate: toIsoDate(at("birthDate")) || at("birthDate"),
    note: at("note"),
  };
}
