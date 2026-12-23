import type { Localized } from "@/i18n";
import { mobileInfo, notInAppText } from "../mobile/mobilePlatform";
import { PIECE_DIFFS } from "../mobile/diffs";
import { findEntry, findGroup } from "../registry";
import type { DocEntry, DocVisualItem } from "../registry/types";
import type { Facet } from "./concepts";
import type { DocsDoc } from "./documents";
import pageSections from "./pageSections.json";

/** La sección de la ficha con las diferencias entre la web y la app. */
const MOBILE_DIFF_SECTION = "diferencias";
const EMPTY_MOBILE = /^(no existen?|no aplica)/i;

const DIFF_FACET: Readonly<Record<string, Facet>> = {
  Medidas: "medida",
  "Al tocar": "toque",
  Estados: "estado",
  Disposición: "disposicion",
  "Lector de pantalla": "accesibilidad",
};

interface Part {
  key: string;
  facet: Facet;
  title: string;
  section: string;
  /** Cómo se llama la sección en la ficha; va en la ruta. */
  sectionTitle: string;
  passages: readonly (string | undefined)[];
  keywords?: string;
  weight?: number;
}

/** Una ficha entera, partida en lo que se puede preguntar de ella. */
export function componentDocs(entry: DocEntry, tr: (value: Localized) => string, familyLabel?: Localized): DocsDoc[] {
  const page = `component:${entry.id}`;
  const description = tr(entry.description);
  const family = tr(familyLabel ?? findGroup(entry.group)?.label ?? entry.group);
  const context = `${entry.name} ${entry.id.replaceAll("-", " ")}`;
  const toDoc = (part: Part): DocsDoc => {
    const passages = part.passages.filter((text): text is string => Boolean(text));
    return {
      id: `${page}/${part.key}`,
      area: "componentes",
      facet: part.facet,
      title: part.title,
      context,
      keywords: part.keywords,
      body: passages.join(" "),
      path: [entry.name, part.sectionTitle],
      page,
      route: { kind: "component", id: entry.id, section: part.section },
      passages,
      weight: part.weight,
    };
  };
  return [
    {
      id: page,
      area: "componentes",
      facet: "que",
      title: entry.name,
      keywords: `${entry.id.replaceAll("-", " ")} ${(entry.tags ?? []).join(" ")} ${family}`,
      body: `${description} ${entry.importPath}`,
      path: [family],
      page,
      route: { kind: "component", id: entry.id },
      passages: [description],
      weight: entry.status === "legacy" ? 0.7 : 1.4,
    },
    ...[...chooseParts(entry, tr), ...visualParts(entry), ...codeParts(entry, tr), ...ruleParts(entry), ...pageParts(entry)].map(toDoc),
    ...mobileDocs(entry, context, page),
  ];
}

function chooseParts(entry: DocEntry, tr: (value: Localized) => string): Part[] {
  const choose = entry.choose;
  if (!choose) return [];
  const base = { section: "cuando", sectionTitle: "Cuándo usarlo" };
  return [
    { ...base, key: "cuando", facet: "cuando", title: `Cuándo usar ${entry.name}`, passages: choose.when },
    ...choose.instead.map((item, index): Part => {
      const other = findEntry(item.use);
      return { ...base, key: `en-vez-${index}`, facet: "cuando", title: item.need, passages: [other && `Para eso, ${other.name}: ${tr(other.description)}`], weight: 0.9 };
    }),
    ...(choose.pitfalls ?? []).map((text, index): Part => ({ ...base, key: `ojo-${index}`, facet: "trampa", title: `Ojo con ${entry.name}`, passages: [text] })),
  ];
}

function visualParts(entry: DocEntry): Part[] {
  const visual = entry.visual;
  if (!visual) return [];
  const items = (list: readonly DocVisualItem[] | undefined, facet: Facet, section: string, sectionTitle: string): Part[] =>
    (list ?? []).map((item) => ({ key: `${section}-${item.id}`, facet, title: item.label, section, sectionTitle, passages: [item.note], keywords: sectionTitle }));
  return [
    ...items(visual.variants?.items, "tipo", "tipos", "Tipos"),
    ...items(visual.sizes?.items, "medida", "tamanos", "Tamaños"),
    ...items(visual.cases?.items, "caso", "casos", "Casos"),
    ...items(visual.states?.items, "estado", "estados", "Estados"),
    ...(visual.anatomy ? [{ key: "anatomia", facet: "anatomia" as const, title: `Anatomía de ${entry.name}`, section: "anatomia", sectionTitle: "Anatomía", passages: [visual.anatomy.marks.join(" · "), visual.anatomy.lead] }] : []),
    ...(visual.inAction ? [{ key: "en-accion", facet: "caso" as const, title: `${entry.name} en acción`, section: "en-accion", sectionTitle: "En acción", passages: [visual.inAction.lead] }] : []),
    ...(visual.keyboard ?? []).map((item, index): Part => ({ key: `tecla-${index}`, facet: "accesibilidad", title: `Tecla ${item.key}`, section: "foco", sectionTitle: "Teclado", passages: [item.does], keywords: "teclado foco" })),
    ...(visual.checks ?? []).map((item): Part => ({ key: `revisar-${item.id}`, facet: "accesibilidad", title: item.title, section: "lista", sectionTitle: "Antes de entregar", passages: [item.detail], keywords: "accesibilidad" })),
    ...(visual.history ?? []).map((item, index): Part => ({ key: `cambio-${index}`, facet: "cambio", title: item.title, section: "cambios", sectionTitle: `Cambios · ${item.date}`, passages: [item.body, item.breaking], keywords: `cambio historial ${item.date}`, weight: 0.6 })),
  ];
}

function codeParts(entry: DocEntry, tr: (value: Localized) => string): Part[] {
  return [
    ...entry.examples.map((item): Part => ({ key: `ejemplo-${item.id}`, facet: "ejemplo", title: item.title, section: "ejemplos", sectionTitle: "Ejemplos", passages: [item.description], keywords: "ejemplo" })),
    ...(entry.recipes ?? []).map((item): Part => ({ key: `receta-${item.id}`, facet: "ejemplo", title: item.title, section: "datos-reales", sectionTitle: "Con datos reales", passages: [item.description, ...item.points], keywords: "servidor guardar" })),
    ...(entry.props ?? []).map((item): Part => ({ key: `prop-${item.name}`, facet: "prop", title: item.name, section: "props", sectionTitle: "Props", passages: [`${tr(item.description)}${item.default ? ` Por defecto: \`${item.default}\`.` : ""}`], keywords: "prop", weight: 0.85 })),
  ];
}

function ruleParts(entry: DocEntry): Part[] {
  const more = { facet: "regla" as const, section: "mas-reglas", sectionTitle: "Más reglas" };
  return [
    ...(entry.guidelines?.do ?? []).map((text, index): Part => ({ ...more, key: `haz-${index}`, title: `Haz: ${entry.name}`, passages: [text] })),
    ...(entry.guidelines?.dont ?? []).map((text, index): Part => ({ ...more, key: `evita-${index}`, title: `Evita: ${entry.name}`, passages: [text] })),
    ...(entry.visual?.rules ?? []).map((rule, index): Part => ({ key: `regla-${index}`, facet: "regla", title: rule.title, section: "haz-y-evita", sectionTitle: "Haz y evita", passages: [rule.good.note, `Evita: ${rule.bad.note}`] })),
  ];
}

/** Botón tiene página propia: sus secciones salen del mismo índice que las de los fundamentos. */
function pageParts(entry: DocEntry): Part[] {
  const page = pageSections.find((item) => item.kind === "component" && item.id === entry.id);
  return (page?.sections ?? []).map((section) => ({ key: `seccion-${section.id}`, facet: section.id === "tamanos" ? "medida" : "seccion", title: section.title, section: section.id, sectionTitle: section.title, passages: [section.lead, ...section.text] }));
}

function mobileDocs(entry: DocEntry, context: string, page: string): DocsDoc[] {
  const info = mobileInfo(entry.id);
  if (!info) return [];
  const base = { area: "movil" as const, page: `${page}:movil`, mobile: true, context: `${context} móvil`, route: { kind: "component" as const, id: entry.id, section: MOBILE_DIFF_SECTION } };
  const summary = info.native?.notes ?? notInAppText(info) ?? info.enLaApp;
  const small = /^igual\.?$/i.test(info.webCompacta) ? "En la web chica, la misma pieza." : `En la web chica: ${info.webCompacta}`;
  return [
    { ...base, id: `${page}/movil`, facet: "que", title: `${entry.name} en móvil`, body: `${summary} ${info.enLaApp} ${small}`, path: [entry.name], passages: [summary, small], weight: 1.15 },
    ...(PIECE_DIFFS[entry.id] ?? [])
      .filter((row) => !EMPTY_MOBILE.test(row.app))
      .map((row): DocsDoc => ({ ...base, id: `${page}/movil/${row.label}`, facet: DIFF_FACET[row.label] ?? "seccion", title: row.label, body: row.app, path: [entry.name, "En móvil"], passages: [row.app] })),
  ];
}
