import type { Localized } from "@/i18n";
import { entrySamples, exampleSection } from "../components/entryCases";
import { nativeDemoId } from "../mobile/nativePreview";
import { NATIVE_IMPLEMENTATIONS } from "../mobile/nativeImplementations";
import { NATIVE_SCENES, nativeSceneItems, type NativeSampleSection, type NativeSceneInfo } from "../mobile/nativeScenes";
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
  /** El código: se encuentra pegándolo. */
  verbatim?: string;
  weight?: number;
  recommends?: string;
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
      verbatim: part.verbatim,
      path: [entry.name, part.sectionTitle],
      page,
      route: { kind: "component", id: entry.id, section: part.section },
      passages,
      weight: part.weight,
      recommends: part.recommends,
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
      verbatim: entry.sourcePath,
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
      return { ...base, key: `en-vez-${index}`, facet: "cuando", title: item.need, passages: [other && `Para eso, ${other.name}: ${tr(other.description)}`], weight: 0.9, recommends: other?.id };
    }),
    ...(choose.pitfalls ?? []).map((text, index): Part => ({ ...base, key: `ojo-${index}`, facet: "trampa", title: `Ojo con ${entry.name}`, passages: [text] })),
  ];
}

function visualParts(entry: DocEntry): Part[] {
  const visual = entry.visual;
  if (!visual) return [];
  const items = (list: readonly DocVisualItem[] | undefined, facet: Facet, section: string, sectionTitle: string): Part[] =>
    (list ?? []).map((item) => ({ key: `${section}-${item.id}`, facet, title: item.label, section, sectionTitle, passages: [item.note], keywords: sectionTitle, verbatim: item.code }));
  /** La entradilla propia de una sección también dice cosas: «Tres tamaños, el de en medio por defecto». */
  const lead = (text: string | undefined, facet: Facet, section: string, sectionTitle: string): Part[] => (text ? [{ key: `${section}-entradilla`, facet, title: `${sectionTitle} de ${entry.name}`, section, sectionTitle, passages: [text], weight: 0.9 }] : []);
  return [
    ...lead(visual.variants?.lead, "tipo", "tipos", "Tipos"),
    ...lead(visual.sizes?.lead, "medida", "tamanos", "Tamaños"),
    ...lead(visual.cases?.lead, "caso", "casos", "Casos"),
    ...lead(visual.states?.lead, "estado", "estados", "Estados"),
    ...items(visual.variants?.items, "tipo", "tipos", "Tipos"),
    ...items(visual.sizes?.items, "medida", "tamanos", "Tamaños"),
    ...items(visual.cases?.items, "caso", "casos", "Casos"),
    ...items(visual.states?.items, "estado", "estados", "Estados"),
    ...(visual.anatomy ? [{ key: "anatomia", facet: "anatomia" as const, title: `Anatomía de ${entry.name}`, section: "anatomia", sectionTitle: "Anatomía", passages: [visual.anatomy.marks.join(" · "), visual.anatomy.lead] }] : []),
    ...(visual.inAction ? [{ key: "en-accion", facet: "caso" as const, title: `${entry.name} en acción`, section: "en-accion", sectionTitle: "En acción", passages: [visual.inAction.lead] }] : []),
    ...(visual.keyboard ?? []).map((item, index): Part => ({ key: `tecla-${index}`, facet: "accesibilidad", title: `Tecla ${item.key}`, section: "foco", sectionTitle: "Teclado", passages: [item.does], keywords: "teclado foco" })),
    ...(visual.checks ?? []).map((item): Part => ({ key: `revisar-${item.id}`, facet: "accesibilidad", title: item.title, section: "lista", sectionTitle: "Antes de entregar", passages: [item.detail], keywords: "accesibilidad", verbatim: item.code })),
    ...(visual.history ?? []).map((item, index): Part => ({ key: `cambio-${index}`, facet: "cambio", title: item.title, section: "cambios", sectionTitle: `Cambios · ${item.date}`, passages: [item.body, item.breaking], keywords: `cambio historial ${item.date}`, weight: 0.6 })),
  ];
}

/** Botón tiene página propia, con sus ejemplos repartidos. */
const BUTTON_EXAMPLES: Readonly<Record<string, readonly [string, string]>> = { variants: ["tipos", "Tipos"], sizes: ["tamanos", "Tamaños"], states: ["estados", "Estados"], icons: ["con-icono", "Con icono"] };

/** Y lo que su página no separa en la vista «Móvil». */
const BUTTON_NATIVE: Readonly<Record<string, string>> = { casos: "con-icono", anatomia: "playground" };

function sectionOf(entry: DocEntry, example: DocEntry["examples"][number]): Pick<Part, "section" | "sectionTitle"> {
  if (entry.id === "button") {
    const [section, sectionTitle] = BUTTON_EXAMPLES[example.id] ?? ["playground", "Pruébalo"];
    return { section, sectionTitle };
  }
  const { id, title } = exampleSection(entry, example);
  return { section: id, sectionTitle: title };
}

function codeParts(entry: DocEntry, tr: (value: Localized) => string): Part[] {
  return [
    ...entry.examples.map((item): Part => ({ key: `ejemplo-${item.id}`, facet: "ejemplo", title: item.title, ...sectionOf(entry, item), passages: [item.description], keywords: "ejemplo", verbatim: item.code })),
    ...(entry.recipes ?? []).map((item): Part => ({ key: `receta-${item.id}`, facet: "ejemplo", title: item.title, section: "datos-reales", sectionTitle: "Con datos reales", passages: [item.description, ...item.points], keywords: "servidor guardar", verbatim: item.code })),
    ...(entry.props ?? []).map((item): Part => ({ key: `prop-${item.name}`, facet: "prop", title: item.name, section: "props", sectionTitle: "Props", passages: [`${tr(item.description)}${item.default ? ` Por defecto: \`${item.default}\`.` : ""}`], keywords: "prop", verbatim: `${item.name} ${item.type}`, weight: 0.85 })),
  ];
}

function ruleParts(entry: DocEntry): Part[] {
  // Sin reglas dibujadas, lo escrito va en «Haz y evita»; Botón y las piezas de la app siempre tienen «Más reglas».
  const own = entry.id === "button" || !findEntry(entry.id) || Boolean(entry.visual?.rules?.length);
  const more = { facet: "regla" as const, section: own ? "mas-reglas" : "haz-y-evita", sectionTitle: own ? "Más reglas" : "Haz y evita" };
  return [
    ...(entry.guidelines?.do ?? []).map((text, index): Part => ({ ...more, key: `haz-${index}`, title: `Haz: ${entry.name}`, passages: [text] })),
    ...(entry.guidelines?.dont ?? []).map((text, index): Part => ({ ...more, key: `evita-${index}`, title: `Evita: ${entry.name}`, passages: [text] })),
    ...(entry.visual?.rules ?? []).map((rule, index): Part => ({ key: `regla-${index}`, facet: "regla", title: rule.title, section: "haz-y-evita", sectionTitle: "Haz y evita", passages: [rule.good.note, `Evita: ${rule.bad.note}`] })),
  ];
}

/** Botón tiene página propia: sus secciones salen del mismo índice que las de los fundamentos. */
function pageParts(entry: DocEntry): Part[] {
  const page = pageSections.find((item) => item.kind === "component" && item.id === entry.id);
  return (page?.sections ?? []).map((section) => ({ key: `seccion-${section.id}`, facet: section.id === "tamanos" ? "medida" : "seccion", title: section.title, section: section.id, sectionTitle: section.title, passages: [section.lead, ...section.text], verbatim: section.verbatim }));
}

const NATIVE_SECTIONS: Readonly<Record<Exclude<NativeSampleSection, "anatomia">, { facet: Facet; title: string }>> = {
  tipos: { facet: "tipo", title: "Tipos" },
  casos: { facet: "caso", title: "Casos" },
  estados: { facet: "estado", title: "Estados" },
  tamanos: { facet: "medida", title: "Tamaños" },
  ejemplos: { facet: "ejemplo", title: "Ejemplos" },
};

/** Lo que la ficha cuenta de la app con la vista «Móvil»: sus tipos, medidas, estados, partes y recetas. */
function nativeSceneDocs(entry: DocEntry, context: string, page: string): DocsDoc[] {
  const scenes = NATIVE_SCENES[entry.id];
  if (!scenes || nativeDemoId(entry.id) !== entry.id) return [];
  const toDoc = (section: string, sectionTitle: string, facet: Facet, item: Pick<NativeSceneInfo, "id" | "code">, title: string, texts: readonly (string | undefined)[]): DocsDoc => {
    const passages = texts.filter((text): text is string => Boolean(text));
    return {
      id: `${page}/movil/${section}-${item.id}`,
      area: "movil",
      facet,
      title,
      context: `${context} móvil`,
      keywords: sectionTitle,
      body: passages.join(" "),
      verbatim: item.code,
      path: [entry.name, "En móvil", sectionTitle],
      page: `${page}:movil`,
      route: { kind: "component", id: entry.id, section: entry.id === "button" ? (BUTTON_NATIVE[section] ?? section) : section },
      passages,
      mobile: true,
      // «xs» a secas no explica nada: detrás de lo que sí.
      weight: passages.length ? 0.9 : 0.4,
    };
  };
  const web = entrySamples(entry);
  const samples = (Object.keys(NATIVE_SECTIONS) as (keyof typeof NATIVE_SECTIONS)[]).flatMap((section) => {
    const { facet, title } = NATIVE_SECTIONS[section];
    // La vista «Móvil» solo pinta las secciones que la ficha ya tiene en la web.
    if (web[section].length === 0) return [];
    const own = new Map((scenes[section] ?? []).map((scene) => [scene.id, scene]));
    return (nativeSceneItems(entry.id, section, web[section]) ?? []).map((item) => toDoc(section, title, facet, { id: item.id, code: own.get(item.id)?.code }, item.label, [item.note, own.get(item.id)?.lead]));
  });
  const anatomy = (scenes.anatomia ?? []).filter((scene) => !scene.skip && scene.parts?.length).map((scene) => toDoc("anatomia", "Anatomía", "anatomia", scene, `Anatomía de ${entry.name} en móvil`, [scene.lead, ...(scene.parts ?? []).map((part) => part.mark)]));
  const recipes = (scenes.datos ?? []).filter((scene) => !scene.skip).map((scene) => {
    const source = entry.recipes?.find((recipe) => recipe.id === scene.id);
    return toDoc("datos-reales", "Con datos reales", "ejemplo", scene, scene.label ?? source?.title ?? scene.id, [scene.note ?? source?.description, ...(scene.points ?? [])]);
  });
  return [...samples, ...anatomy, ...recipes];
}

function mobileDocs(entry: DocEntry, context: string, page: string): DocsDoc[] {
  const info = mobileInfo(entry.id);
  if (!info) return [];
  const base = { area: "movil" as const, page: `${page}:movil`, mobile: true, context: `${context} móvil`, route: { kind: "component" as const, id: entry.id, section: MOBILE_DIFF_SECTION } };
  const native = NATIVE_IMPLEMENTATIONS[entry.id];
  const summary = info.native?.notes ?? notInAppText(info) ?? info.enLaApp;
  const small = /^igual\.?$/i.test(info.webCompacta) ? "En la web chica, la misma pieza." : `En la web chica: ${info.webCompacta}`;
  return [
    { ...base, id: `${page}/movil`, facet: "que", title: `${entry.name} en móvil`, body: `${summary} ${info.enLaApp} ${small}`, path: [entry.name], passages: [summary, small], verbatim: native ? `${native.importPath} ${native.sourcePath}` : undefined, weight: 1.15 },
    ...nativeSceneDocs(entry, context, page),
    ...(PIECE_DIFFS[entry.id] ?? [])
      .filter((row) => !EMPTY_MOBILE.test(row.app))
      .map((row): DocsDoc => ({ ...base, id: `${page}/movil/${row.label}`, facet: DIFF_FACET[row.label] ?? "seccion", title: row.label, body: row.app, path: [entry.name, "En móvil"], passages: [row.app] })),
  ];
}
