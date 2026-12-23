import { entrySamples } from "../components/entryCases";
import { findEntry } from "../registry";
import type { DocEntry, DocVisualItem } from "../registry/types";
import { NATIVE_SCENES, nativeSampleId, type NativeSampleSection } from "./nativeScenes";

/** Una pastilla del comparador: la misma muestra en la web y en la app. */
export interface ComparePair {
  id: string;
  label: string;
  web: DocVisualItem;
  app: { piece: string; scene: string; hug: boolean; label?: string };
}

/** Cuántas pastillas lleva el comparador: las primeras, que son las que más se usan. */
export const MAX_PAIRS = 4;

/** De dónde salen las muestras, en orden. Todas las pastillas de una ficha son de la misma sección. */
const SECTIONS: readonly NativeSampleSection[] = ["tipos", "casos", "ejemplos", "estados", "tamanos"];

/**
 * Las fichas que no se emparejan por id. A la izquierda la muestra de la web («seccion.id», o «ficha/seccion.id» si la de
 * otra ficha enseña lo mismo abierto); a la derecha, la de la app.
 */
export const PAIRED: Readonly<Record<string, readonly (readonly [web: string, app: string])[]>> = {
  // En «Tipos», la web enseña el botón que las abre: aquí se compara lo que se abre.
  dialog: [["estados.dialog-ready", "estados.dialog-ready"], ["estados.dialog-invalid", "estados.dialog-invalid"], ["estados.dialog-saving", "estados.dialog-saving"]],
  sheet: [["drawer-shell/tipos.right", "tipos.right"], ["drawer-shell/tipos.bottom", "tipos.bottom"], ["drawer-shell/tipos.left", "tipos.left"]],
  // En la web, «Tipos» enseña el botón y la app lo que se abre: la anatomía es la pieza abierta en los dos lados.
  "dropdown-menu": [["anatomia.pieza", "anatomia.pieza"]],
  "context-menu": [["anatomia.pieza", "anatomia.pieza"]],
  "feedback-dialog": [["anatomia.pieza", "anatomia.pieza"]],
  "detail-drawer": [["anatomia.pieza", "anatomia.pieza"]],
  "settings-drawer": [["anatomia.pieza", "anatomia.pieza"], ["tipos.index", "tipos.index"]],
  // El campo cerrado: lo que se abre es otra pantalla en la app.
  "picker-field": [["estados.empty", "estados.empty"], ["estados.chosen", "estados.chosen"], ["estados.locked", "estados.locked"]],
  "searchable-select": [["estados.empty", "estados.empty"], ["estados.picked", "estados.picked"], ["estados.disabled", "estados.disabled"]],
  "action-footer": [["tipos.end", "tipos.end"], ["tipos.stretch", "tipos.stretch"], ["casos.one", "casos.one"]],
  "thema-toaster": [["sonner/tipos.sonner-success", "tipos.success"], ["sonner/tipos.sonner-info", "tipos.info"], ["sonner/tipos.sonner-warning", "tipos.warning"], ["sonner/tipos.sonner-error", "tipos.error"]],
  // Las que en la app hace otra pieza.
  sonner: [["tipos.sonner-success", "tipos.success"], ["tipos.sonner-info", "tipos.info"], ["tipos.sonner-warning", "tipos.warning"], ["tipos.sonner-error", "tipos.error"]],
  "activity-dropdown": [["estados.activity-closed", "estados.activity-closed"], ["estados.activity-open", "estados.activity-open"]],
  "selectable-card": [["estados.rest", "estados.empty"], ["estados.selected", "estados.selected"], ["estados.disabled", "estados.disabled"]],
  "tabs-nav": [["tipos.few", "casos.client"]],
  "empty-state-action-button": [["tipos.icon", "casos.empty-icon"], ["tipos.text", "casos.empty-text"], ["estados.loading", "casos.empty-loading"], ["estados.disabled", "casos.empty-disabled"]],
  "feedback-launcher": [["tipos.pill", "tipos.manual"]],
  "status-badge-animated": [["tipos.success", "casos.import-success"], ["tipos.pending", "casos.import-pending"], ["tipos.failed", "casos.import-failed"], ["tipos.info", "casos.import-info"]],
  "period-selector": [["estados.empty", "estados.empty"], ["estados.filled", "estados.preset"], ["estados.error", "estados.error"], ["estados.disabled", "estados.disabled"]],
  "date-filter-bar": [["estados.period", "estados.preset"], ["estados.range", "estados.range"], ["estados.disabled", "estados.disabled-day"]],
  "line-chart": [["estados.data", "estados.data"], ["estados.loading", "estados.loading"], ["estados.empty", "estados.empty"], ["estados.error", "estados.error"]],
  "donut-chart": [["tipos.donut", "estados.data"], ["estados.empty", "estados.empty"]],
  "kpi-card": [["ejemplos.plain", "ejemplos.plain"], ["ejemplos.with-actions", "ejemplos.with-actions"]],
  "ai-loader": [["tipos.card", "casos.loader-card"], ["tipos.inline", "casos.loader-inline"]],
  "chat-panel": [["tipos.agent", "estados.new"]],
  "confirm-action-popover": [["casos.destructive", "casos.confirm"]],
  "rail-overflow-menu": [["ejemplos.basic", "ejemplos.basic"], ["ejemplos.sub-items", "ejemplos.sub-items"]],
  "page-shell": [["tipos.normal", "casos.catalog"]],
  "company-menu": [["casos.default", "casos.default"]],
  "thema-carousel": [["ejemplos.cards", "ejemplos.cards"], ["ejemplos.hero", "ejemplos.hero"]],
  "admin-shell": [["casos.dashboard", "casos.basic"]],
  reveal: [["tipos.block", "casos.block"], ["tipos.grid", "casos.grid"]],
  calendar: [["estados.calendar-empty", "estados.empty"], ["estados.calendar-picked", "estados.filled"]],
};

function webSample(entry: DocEntry, ref: string): DocVisualItem | undefined {
  const [path, owner] = ref.split("/").reverse();
  const source = owner ? findEntry(owner) : entry;
  const [section, id] = path.split(".") as [NativeSampleSection, string];
  return source && entrySamples(source)[section].find((item) => item.id === id);
}

function appSample(piece: string, ref: string): ComparePair["app"] | undefined {
  const [section, id] = ref.split(".") as [NativeSampleSection, string];
  const found = NATIVE_SCENES[piece]?.[section]?.find((scene) => scene.id === id && !scene.skip);
  return found && { piece, scene: ref, hug: found.hug === true, label: found.label };
}

function pairOf(entry: DocEntry, piece: string, web: string, app: string): ComparePair[] {
  const item = webSample(entry, web);
  const scene = appSample(piece, app);
  if (!item || !scene) return [];
  // Hay muestras de la web cuyo nombre es la prop («minimal»): ahí se lee mejor el de la app.
  const label = /^[a-z]/.test(item.label) ? (scene.label ?? item.label) : item.label;
  return [{ id: web, label, web: item, app: scene }];
}

/**
 * Qué compara «Diferencias con la web»: una muestra a la vez, la misma a los dos lados. Se busca por id en los tipos y,
 * si no hay, en los casos, los ejemplos y los estados. Vacío si la pieza no está en la app: eso lo cuenta `appStandIns`.
 */
export function comparePairs(entry: DocEntry): ComparePair[] {
  const piece = nativeSampleId(entry.id);
  if (!piece) return [];
  const paired = PAIRED[entry.id];
  if (paired) return paired.flatMap(([web, app]) => pairOf(entry, piece, web, app));
  // Por id solo si las muestras son de esta ficha: dos fichas pueden llamar igual a cosas distintas.
  if (piece !== entry.id) return [];
  const samples = entrySamples(entry);
  for (const section of SECTIONS) {
    const pairs = samples[section].flatMap((item) => pairOf(entry, piece, `${section}.${item.id}`, `${section}.${item.id}`));
    if (pairs.length) return pairs.slice(0, MAX_PAIRS);
  }
  return [];
}
