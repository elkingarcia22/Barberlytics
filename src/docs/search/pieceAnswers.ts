import { resolveLocalized, type LocaleId } from "@/i18n";
import { defaultValues } from "../components/knobValues";
import { mobileInfo, notInAppText } from "../mobile/mobilePlatform";
import { NATIVE_IMPLEMENTATIONS } from "../mobile/nativeImplementations";
import { findEntry } from "../registry";
import type { DocEntry } from "../registry/types";
import type { AskKind } from "./asks";

/**
 * La respuesta a «cómo la importo», «cómo se usa», «qué reglas tiene», «cuál elijo» o «qué es» de una
 * pieza, armada con lo que ya dice su ficha: así una pieza nueva responde sin escribirle nada.
 */
export interface PieceAnswer {
  title: string;
  text: string;
  code?: string;
  /** La sección de la ficha donde se explica. */
  section?: string;
}

/** Un ejemplo más largo ya no se lee de un vistazo: para eso está la ficha. */
const MAX_CODE_LINES = 16;
const MAX_RULES = 3;
const MAX_CHOICES = 5;

const lines = (items: readonly (string | false | undefined)[]): string => items.filter(Boolean).join("\n");
const trimDot = (text: string): string => text.trim().replace(/\.$/, "");
const lower = (text: string): string => (/^\p{Lu}\p{Ll}/u.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text);
/** Solo la primera frase: la ficha tiene el resto. */
const firstSentence = (text: string): string => /^.+?[.:](?=\s|$)/s.exec(text)?.[0].replace(/:$/, ".") ?? text;

/** El uso más corto que se puede copiar: el de «Pruébalo» o, si es largo, el primer ejemplo que quepa. */
function sampleOf(entry: DocEntry): string | undefined {
  const { playground } = entry;
  const samples = [playground?.code(defaultValues(playground.controls) as Parameters<typeof playground.code>[0]), ...entry.examples.map((item) => item.code), entry.visual?.cases?.items[0]?.code];
  return samples.find((code): code is string => Boolean(code) && (code ?? "").split("\n").length <= MAX_CODE_LINES);
}

function codeOf(entry: DocEntry, isMobile: boolean): string | undefined {
  if (isMobile) return NATIVE_IMPLEMENTATIONS[entry.id]?.importPath;
  const sample = sampleOf(entry);
  const own = entry.importPath.trim();
  if (!sample) return own;
  return sample.includes("import ") ? sample : `${own}\n\n${sample}`;
}

function rulesOf(entry: DocEntry): { good: string[]; bad: string[] } {
  const drawn = entry.visual?.rules ?? [];
  const good = [...(entry.guidelines?.do ?? []), ...drawn.map((rule) => `${trimDot(rule.title)}: ${lower(rule.good.note)}`)];
  const bad = [...(entry.guidelines?.dont ?? []), ...drawn.map((rule) => rule.bad.note)];
  return { good: good.slice(0, MAX_RULES), bad: bad.slice(0, MAX_RULES) };
}

/** Dónde vive en la app, o por qué no está. */
function mobileLine(entry: DocEntry): string | undefined {
  const info = mobileInfo(entry.id);
  if (!info) return undefined;
  return NATIVE_IMPLEMENTATIONS[entry.id] ? `En la app: ${info.native?.notes ?? info.enLaApp}` : (notInAppText(info) ?? info.enLaApp);
}

/** Las fichas dicen sus reglas y sus casos solo en español: en inglés va la descripción y el código, y se avisa. */
function englishAnswer(entry: DocEntry, kind: AskKind, isMobile: boolean): PieceAnswer {
  const { name, choose } = entry;
  const isTranslated = typeof entry.description === "object" && Boolean(entry.description.en);
  const description = resolveLocalized(entry.description, "en");
  const note = !isTranslated && "(Its page is only in Spanish for now.)";
  const section = kind === "reglas" ? (entry.visual?.rules?.length ? "mas-reglas" : "haz-y-evita") : choose ? "cuando" : "importar";
  if (kind === "importar") return { title: `Import ${name}`, text: "Copy the first line to the top of your file and use the piece where you need it.", code: codeOf(entry, isMobile), section: "importar" };
  if (kind === "que-es") return { title: name, text: lines([description, note]), section: choose ? "cuando" : undefined };
  if (kind === "hacer") return { title: `How to use ${name}`, text: lines([firstSentence(description), note]), code: codeOf(entry, isMobile), section };
  return { title: kind === "reglas" ? `Rules for ${name}` : name, text: lines([firstSentence(description), "The full detail is on its page, in Spanish for now."]), section };
}

export function pieceAnswer(entry: DocEntry, kind: AskKind, isMobile: boolean, locale: LocaleId): PieceAnswer | undefined {
  const { name, choose } = entry;
  const description = resolveLocalized(entry.description, locale);
  if (locale === "en") return englishAnswer(entry, kind, isMobile);
  const app = isMobile ? mobileLine(entry) : undefined;
  if (kind === "importar") {
    return { title: `Importar ${name}`, text: app ?? "Copia la primera línea arriba de tu archivo y usa la pieza donde la necesites.", code: codeOf(entry, isMobile), section: "importar" };
  }
  if (kind === "reglas") {
    const { good, bad } = rulesOf(entry);
    if (good.length + bad.length === 0) return undefined;
    return { title: `Reglas de ${name}`, text: lines([good.length > 0 && "Haz:", ...good.map((text) => `✓ ${text}`), bad.length > 0 && "Evita:", ...bad.map((text) => `✕ ${text}`)]), section: entry.visual?.rules?.length ? "mas-reglas" : "haz-y-evita" };
  }
  if (kind === "cual" && choose) {
    const others = choose.instead.slice(0, MAX_CHOICES).map((item) => `• ${trimDot(item.need)} → ${findEntry(item.use)?.name ?? item.use}`);
    return { title: "Depende de lo que necesites", text: lines([...choose.when.slice(0, 2).map((text) => `• ${trimDot(text)} → ${name}`), ...others]), section: "cuando" };
  }
  if (kind === "que-es" || kind === "cual") {
    return { title: name, text: lines([description, choose?.when[0] && `Úsalo cuando: ${lower(choose.when[0])}`, app]), section: choose ? "cuando" : undefined };
  }
  const { good, bad } = rulesOf(entry);
  const warning = choose?.pitfalls?.[0] ?? bad[0];
  return {
    title: `Cómo usar ${name}`,
    text: lines([firstSentence(description), choose?.when[0] && `Cuándo: ${lower(choose.when[0])}`, good[0] && `Recuerda: ${lower(good[0])}`, warning && `Ojo: ${lower(warning)}`, app]),
    code: codeOf(entry, isMobile),
    section: choose ? "cuando" : "importar",
  };
}
