import { needsFullWidth } from "../mobile/wideCompare";
import type { DocEntry, DocExample, DocVisualItem } from "../registry/types";

/** Un ejemplo del registro pintado como caso: mismo lienzo y misma tarjeta que los bloques visuales. */
function exampleAsCase(entryId: string, example: DocExample): DocVisualItem {
  return { span: needsFullWidth(entryId, example.id) ? "full" : undefined, id: example.id, label: example.title, note: example.description, code: example.code, render: example.render };
}

const COVERED_IDS = {
  variants: ["variants", "variantes", "types", "tipos"],
  sizes: ["sizes", "tamanos", "size", "scale", "escala"],
  states: ["states", "estados"],
} as const;

/** Los ejemplos que ningún bloque visual cuenta ya. Sin controles, el primero abre la ficha y no se repite. */
export function pendingExamples(entry: DocEntry): DocVisualItem[] {
  const { playground, examples, visual } = entry;
  const covered = new Set<string>([
    ...(visual?.variants ? COVERED_IDS.variants : []),
    ...(visual?.sizes ? COVERED_IDS.sizes : []),
    ...(visual?.states ? COVERED_IDS.states : []),
  ]);
  const hero = playground ? undefined : examples[0];
  return examples.filter((example) => example !== hero && !covered.has(example.id)).map((example) => exampleAsCase(entry.id, example));
}

/** Los de «Código › Ejemplos»: con «Casos» propios, los ejemplos no salen en «Uso» y van ahí, enteros. */
export const codeExamples = (entry: DocEntry): DocVisualItem[] => (entry.visual?.cases ? pendingExamples(entry) : []);

/** En qué sección de la ficha está un ejemplo: no todos tienen «Ejemplos», muchos salen en «Uso». */
export function exampleSection(entry: DocEntry, example: DocExample): { id: string; title: string } {
  if (codeExamples(entry).some((item) => item.id === example.id)) return { id: "ejemplos", title: "Ejemplos" };
  if (pendingExamples(entry).some((item) => item.id === example.id)) return { id: "casos", title: entry.visual ? "Casos" : "Ejemplos" };
  if (!entry.playground && entry.examples[0] === example) return { id: "pruebalo", title: example.title };
  if ((COVERED_IDS.variants as readonly string[]).includes(example.id)) return { id: "tipos", title: "Tipos" };
  if ((COVERED_IDS.sizes as readonly string[]).includes(example.id)) return { id: "tamanos", title: "Tamaños" };
  return { id: "estados", title: "Estados" };
}

/** Las muestras de la web de cada sección, con las que se emparejan las de la app por id. */
export function entrySamples(entry: DocEntry): Readonly<Record<"tipos" | "casos" | "estados" | "tamanos" | "anatomia" | "ejemplos", DocVisualItem[]>> {
  return { tipos: entry.visual?.variants?.items ?? [], casos: entry.visual?.cases?.items ?? pendingExamples(entry), estados: entry.visual?.states?.items ?? [], tamanos: entry.visual?.sizes?.items ?? [], anatomia: entry.visual?.anatomy ? [{ id: "pieza", label: "Anatomía", render: entry.visual.anatomy.render }] : [], ejemplos: codeExamples(entry) };
}
