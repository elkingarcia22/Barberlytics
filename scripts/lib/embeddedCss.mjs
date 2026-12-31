/**
 * Convierte la hoja de Vaho en una que puede vivir con Bootstrap, MUI y el CSS de otra app:
 *
 *  - cada clase lleva prefijo (`.p-4` → `.vh-p-4`), así que un `.p-4 !important` ajeno no la alcanza;
 *  - toda regla exige la marca `.vaho`, que solo tienen los elementos que dibuja Vaho;
 *  - sobre `:root`, `html` y `body` quedan nada más las variables; la letra y el color que se heredan pasan
 *    al primer elemento de Vaho de cada rama;
 *  - las animaciones cambian de nombre, porque `spin` o `fade-in` los tiene cualquiera.
 *
 * La marca suma lo mismo a todas las reglas: el orden entre ellas no cambia.
 */
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";

export const MARK = "vaho";
export const PREFIX = "vh-";
/** Clases que no se renombran: `dark` la pone la app anfitriona y `tilt-reset` se escribe directo en el DOM. */
const KEEP = new Set(["dark", "tilt-reset"]);
/** Atributos que ponen librerías de terceros en elementos sin la marca. Nadie más los usa. */
const THIRD_PARTY = /^(data-radix-|data-sonner-|cmdk|data-vaul)/;
const INHERITED = /^(color|font(-.+)?|line-height|letter-spacing|text-rendering|-webkit-font-smoothing|-moz-osx-font-smoothing)$/;

/** Lo que un contenedor ajeno podría contagiar por herencia (un `.text-center`, un modal con `pre-line`). */
const HOST_RESETS = [
  ["font-size", "1rem"],
  ["font-weight", "400"],
  ["font-style", "normal"],
  ["text-align", "start"],
  ["text-transform", "none"],
  ["white-space", "normal"],
];

/** Parte un selector en sus compuestos (`a.b > c` → [a.b], [c]). */
function compounds(selector) {
  const groups = [[]];
  for (const node of selector.nodes) {
    if (node.type === "combinator") groups.push([]);
    else groups.at(-1).push(node);
  }
  return groups;
}

const isRootNode = (node) => (node.type === "pseudo" && /^:(root|host)$/.test(node.value)) || (node.type === "tag" && /^(html|body)$/.test(node.value));

function hasClass(node) {
  if (node.type === "class") return !KEEP.has(node.value);
  if (node.type === "pseudo") {
    let found = false;
    node.walkClasses((c) => {
      if (!KEEP.has(c.value)) found = true;
    });
    return found;
  }
  return false;
}

const isPseudoElement = (node) => node.type === "pseudo" && (node.value.startsWith("::") || /^:(before|after|first-line|first-letter)$/.test(node.value));

function addMark(selector, group) {
  // Dos veces la misma clase: así gana también a un `.formulario .fila input` de la app.
  const mark = selectorParser.selector({ nodes: [selectorParser.className({ value: MARK }), selectorParser.className({ value: MARK })] });
  const pseudo = group.find(isPseudoElement);
  if (pseudo) {
    mark.spaces.before = pseudo.spaces.before;
    pseudo.spaces.before = "";
    selector.insertBefore(pseudo, mark);
    return;
  }
  const universal = group.find((node) => node.type === "universal");
  const last = group.at(-1);
  mark.spaces.after = last.spaces.after;
  last.spaces.after = "";
  selector.insertAfter(last, mark);
  if (universal) {
    mark.spaces.before = universal.spaces.before;
    universal.remove();
  }
}

/** `"root"` si apunta al documento, `"body"` si es `html`/`body` sin más, o el selector ya aislado. */
function scopeSelector(raw, classes) {
  let kind = null;
  const out = selectorParser((root) => {
    const selector = root.first;
    const groups = compounds(selector);
    const subject = groups.at(-1);
    if (subject.some(isRootNode) || (groups.length === 1 && subject.every((n) => n.type === "class" && KEEP.has(n.value)))) {
      kind = groups.length === 1 && (subject.length === 1 || subject.some((n) => n.type === "pseudo" && n.value === ":host")) ? "root" : "root-conditional";
      return;
    }
    const withClass = groups.find((group) => group.some(hasClass));
    const foreign = subject.some((n) => n.type === "attribute" && THIRD_PARTY.test(n.attribute));
    selector.walkClasses((c) => {
      if (KEEP.has(c.value)) return;
      classes.add(c.value);
      c.value = PREFIX + c.value;
    });
    if (withClass) addMark(selector, withClass);
    else if (!foreign) addMark(selector, subject);
  }).processSync(raw);
  return kind ?? out;
}

/**
 * @param {string} css hoja compilada de Vaho
 * @param {{ inlineAnimations?: (name: string) => boolean }} [options] animaciones que el código nombra en `style`
 * @returns {{ css: string, classes: string[] }}
 */
export function embedCss(css, { inlineAnimations = () => false } = {}) {
  const root = postcss.parse(css);
  const classes = new Set();
  const keyframes = new Set();
  const inherited = new Map(HOST_RESETS);

  root.walkAtRules(/keyframes$/, (rule) => {
    if (!inlineAnimations(rule.params)) keyframes.add(rule.params);
  });
  root.walkAtRules(/keyframes$/, (rule) => {
    if (keyframes.has(rule.params)) rule.params = PREFIX + rule.params;
  });

  root.walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    const scoped = [];
    const documentSelectors = [];
    let plainRoot = false;
    for (const selector of rule.selectors) {
      const result = scopeSelector(selector, classes);
      if (result === "root" || result === "root-conditional") {
        documentSelectors.push(selector);
        plainRoot ||= result === "root" && rule.parent.type === "root" && !/dark/.test(selector);
      } else scoped.push(result);
    }
    if (documentSelectors.length) {
      const variables = rule.nodes.filter((n) => n.type === "decl" && n.prop.startsWith("--") && !n.prop.startsWith("--tw-"));
      if (plainRoot) for (const n of rule.nodes) if (n.type === "decl" && INHERITED.test(n.prop) && n.value !== "inherit") inherited.set(n.prop, n.value);
      if (variables.length) rule.before(postcss.rule({ selectors: documentSelectors, nodes: variables.map((n) => n.clone()) }));
    }
    if (scoped.length) rule.selectors = scoped;
    else rule.remove();
  });

  root.walkDecls(/^(-webkit-)?animation(-name)?$/, (decl) => {
    decl.value = decl.value.replace(/[\w-]+/g, (word) => (keyframes.has(word) ? PREFIX + word : word));
  });

  const own = `.${MARK}.${MARK}`;

  // Antes que nada, cada pieza suelta lo que la app dice de su etiqueta (`label { margin-bottom }`). Los SVG y las
  // imágenes no: su tamaño y su dibujo vienen en atributos, y `revert` también los borraría.
  const reset = postcss.parse(
    `${own}:where(:not(svg, svg *, img, video)){all:revert}${own}{color-scheme:light}.dark ${own}{color-scheme:dark}`
  );
  root.prepend(...reset.nodes);

  // El primer elemento de Vaho de cada rama trae su letra y su color; de ahí para dentro se hereda. Va tras las
  // bases que dicen `inherit` (botones, campos), que aquí heredarían de la app. Un icono suelto no cuenta: toma el
  // color del botón ajeno donde lo pongan. `:not(x-vaho)` solo iguala el peso de una regla de etiqueta.
  const edge = postcss.rule({ selector: `:where(:not(.${MARK})) > ${own}:where(:not(svg)):not(x-vaho)` });
  for (const [prop, value] of inherited) edge.append({ prop, value });
  let lastBase = root.nodes[2];
  root.each((node) => {
    if (node.type === "rule" && !node.selector.includes(`.${PREFIX}`) && node.nodes.some((n) => n.type === "decl" && /^(font(-.+)?|color|letter-spacing|line-height)$/.test(n.prop) && n.value === "inherit")) lastBase = node;
  });
  lastBase.after(edge);

  return { css: root.toString(), classes: [...classes].sort() };
}
