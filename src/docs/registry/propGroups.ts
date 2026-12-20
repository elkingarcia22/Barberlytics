import type { DocProp } from "./types";
import { PROP_SECTIONS } from "./propSections";

export interface PropGroup {
  /** El nombre de la subpieza o de la sección; `null` en una ficha con un solo bloque. */
  title: string | null;
  /** Si el título es el nombre de una pieza o de un tipo: se escribe como código. */
  isCode: boolean;
  props: readonly DocProp[];
}

/** `KanbanItem.title` y `FilterPanelSwitch · count`: la subpieza y su prop. */
const SUBPIECE = /^([A-Z]\w*)\s*[.·]\s*(.+)$/;

function bySubpiece(name: string, props: readonly DocProp[]): PropGroup[] {
  const groups = props.reduce<ReadonlyMap<string, readonly DocProp[]>>((map, prop) => {
    const [, owner = name, own = prop.name] = SUBPIECE.exec(prop.name) ?? [];
    return new Map([...map, [owner, [...(map.get(owner) ?? []), { ...prop, name: own }]]]);
  }, new Map());
  return [...groups].map(([title, items]) => ({ title, isCode: true, props: items }));
}

/**
 * La tabla de props partida en bloques que se leen de una vez: por subpieza cuando la ficha la
 * nombra, por tema en las piezas largas (`propSections.ts`) y en un solo bloque en las demás.
 */
export function groupProps(entry: { id: string; name: string; props?: readonly DocProp[] }): PropGroup[] {
  const props = entry.props ?? [];
  const sections = PROP_SECTIONS[entry.id];
  if (sections) {
    const find = (name: string) => props.find((prop) => prop.name === name);
    return Object.entries(sections).map(([title, names]) => ({ title, isCode: false, props: names.flatMap((name) => find(name) ?? []) }));
  }
  const groups = bySubpiece(entry.name, props);
  return groups.length > 1 ? groups : [{ title: null, isCode: false, props }];
}
