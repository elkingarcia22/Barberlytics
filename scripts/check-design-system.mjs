#!/usr/bin/env node
/**
 * npm run check — las reglas del sistema de diseño, aplicadas al código.
 *
 * Revisa `src/` (y solo los archivos cambiados con `--changed`) y falla si:
 *   1. se importa otra librería de interfaz o iconos (MUI, Chakra, Ant, @radix-ui/react-*…);
 *   2. aparece un color escrito a mano (hex/rgb/hsl) fuera de los tokens y temas;
 *   3. se usa la paleta cruda de Tailwind (`bg-blue-500`, `text-gray-600`…) fuera de la doc;
 *   4. se fija un tamaño de letra o un z-index a mano (`text-[13px]`, `z-[999]`) en producto;
 *   5. hay un `<svg` pegado fuera de `src/icons` y `src/components`;
 *   6. una pantalla fija su propio ancho máximo en vez de dejárselo al marco;
 *   6b. se pide un icono con un nombre que no está en el registro (hoy caería al fallback
 *       en silencio) o una pantalla de `src/features` no está enrutada;
 *   7. se tocaron archivos protegidos (tokens, temas, shell, configuración) respecto a `main`;
 *   8. el catálogo de `ai-tools/` no corresponde al registro actual (falta `npm run catalog`);
 *   9. el mapa del código (`ai-tools/CODEMAP.md`) no corresponde a `src/` (falta `npm run codemap`);
 *  10. un botón de eliminar (con la papelera) no va con `variant="destructive"`;
 *  11. hay una clase que no pinta nada: Tailwind la ignora sin avisar (sintaxis de la v4, un
 *      token que no existe, un modificador sin declarar). Error en todo `src/`.
 *  13. texto suelto en el JSX de producto (`texto-suelto`, `lib/ui-literals.mjs`): va por `t()`.
 *  14. (aviso) en la app móvil, un margen lateral suelto (`margen-suelto`, `lib/screen-margins.mjs`): va con
 *      `px-page` si es el margen de la pantalla o `px-card` si es el relleno de un bloque.
 *  12. (aviso) un texto del catálogo (español o inglés) rompe la voz: vocabulario, palabra vetada, usted o
 *      género supuesto, botones y plurales a mano (`voz/*`, reglas en `lib/voice.mjs`). Lo mismo con el
 *      texto escrito en componentes, datos de demo y la doc (`proseStrings`), salvo lo legal.
 *
 * Reporta todos los hallazgos de cada archivo, no solo el primero. Salida 1 si hay errores.
 *
 * Severidad: en código de producto (`src/features`, `src/app`, `src/lib`) todo es error.
 * Dentro del sistema (`src/components`, `src/icons`, `src/themes`) las mismas reglas son
 * aviso: es deuda heredada que se paga archivo a archivo, no de golpe. `--strict` sube todo
 * a error; `--warn-only` baja todo a aviso.
 */
import { execSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { catalogSourceHash } from "./catalog-source.mjs";
import { FOREIGN_UI, RAW_COLOR, RAW_FONT_SIZE, RAW_PALETTE, RAW_SVG, RAW_Z, RULE_MESSAGES } from "./lib/design-rules.mjs";
import { longDescriptions } from "./lib/description-lines.mjs";
import { looseScreenMargins } from "./lib/screen-margins.mjs";
import { reviewEntry } from "./lib/voice.mjs";

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const WARN_ONLY = args.has("--warn-only");
const STRICT = args.has("--strict");
const CHANGED_ONLY = args.has("--changed");
const QUIET = args.has("--quiet");

/**
 * Dónde sí puede vivir cada excepción, y por qué. Una excepción se añade
 * aquí, con su motivo, y nunca apagando la regla en el archivo.
 *
 * - `styles`/`themes`: son la fuente de los tokens; ahí el color literal es el dato.
 * - `charts`: ECharts pinta en canvas y recibe colores resueltos, no clases.
 * - `docs`: los ejemplos muestran valores a propósito (un swatch, un snippet).
 * - `appShellData.ts`: el color corporativo de una empresa es un dato de dominio
 *   que en producción llega del backend, no una decisión de diseño.
 * - `CompanyMenu.tsx`: dibuja el logotipo de Google; una marca de terceros no
 *   puede repintarse con los tokens del tema.
 * - `GlassIcon.tsx`: los gradientes son el efecto de vidrio, no color de interfaz.
 * - `border-beam`/`moving-border-beam`: el haz es un degradado decorativo que el
 *   usuario ajustó a mano; cambiarlo cambiaría la identidad de IA.
 * - `ColorPicker.tsx`: el espectro (matiz, saturación, brillo) es el propio dato que
 *   se elige; no hay token que lo pinte.
 * - `HairCanvas.tsx`: pinta en canvas con los tokens del tema ya resueltos
 *   (`--primary`, `--foreground`), igual que charts; no hay clase que llegue ahí.
 * - `HairBurst.tsx`: colores de pelo de verdad; es material, como una foto, no interfaz.
 * - `barberlyticsBrandColors.ts`: el gradiente fijo de la marca; no sigue al tema a propósito.
 * - `themes/`: el selector de tema es cromo del marco y usa su propia escala
 *   pequeña (10 y 11 px), como la barra lateral y el pie (ver Tipografía).
 */
const BRAND_AND_EFFECT = [
  /^src\/components\/app-shell\/appShellData\.ts$/,
  /^src\/components\/app-shell\/CompanyMenu\.tsx$/,
  /^src\/icons\/(GlassIcon\.tsx|glass\.ts)$/,
  /^src\/components\/ui\/(moving-)?border-beam\.tsx$/,
  /^src\/components\/atmosphere\/(Hair(Canvas|Burst)\.tsx|hairStrands\.ts)$/,
  /^src\/components\/ui\/barberlyticsBrandColors\.ts$/,
  /^src\/components\/forms\/ColorPicker\.tsx$/,
];

const ALLOW = {
  color: [/^src\/styles\//, /^src\/themes\//, /^src\/components\/charts\//, /^src\/docs\//, /^src\/lib\/tone\.ts$/, /\.css$/, /\.test\.tsx?$/, ...BRAND_AND_EFFECT],
  palette: [/^src\/docs\//, /^src\/components\/charts\/theme\.ts$/, /\.test\.tsx?$/, ...BRAND_AND_EFFECT],
  fontSize: [/^src\/docs\//, /^src\/themes\//, /\.test\.tsx?$/],
  // En los componentes lo vigila `src/components/componentTokens.test.ts`: ahí `z-[1]` sí vale.
  z: [/^src\/docs\//, /^src\/components\//],
  // El puntero del ratón solo admite un SVG suelto en `cursor: url()`: no puede ser un ThemaIcon.
  svg: [/^src\/themes\/cursors\.ts$/, /^src\/icons\//, /^src\/components\//, /^src\/docs\//],
  /** Los snippets de la doc enseñan a propósito nombres que no existen (el fallback). */
  iconName: [/^src\/docs\//],
};

const PROTECTED = [
  /^src\/styles\//,
  /^src\/themes\//,
  /^src\/components\/app-shell\//,
  /^tailwind\.config\.js$/,
  /^vite(\.lib)?\.config\.ts$/,
  /^vitest\.config\.ts$/,
  /^playwright\.config\.ts$/,
  /^scripts\//,
  /^\.github\//,
  /^package\.json$/,
];

const PRODUCT = /^src\/(features|app|lib|mocks)\//;
const findings = [];
const add = (file, line, rule, message, level = "error") => {
  const inProduct = PRODUCT.test(file);
  const resolved = WARN_ONLY ? "warn" : level === "error" && !inProduct && !STRICT ? "warn" : level;
  findings.push({ file, line, rule, message, level: resolved });
};
const allowed = (file, list) => list.some((re) => re.test(file));

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (name === "node_modules" || name === "dist" || name === "dist-lib") continue;
      walk(full, out);
    } else if (/\.(tsx?|css)$/.test(name) && !name.endsWith(".d.ts")) out.push(full);
  }
  return out;
}

function git(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

function changedFiles() {
  const base = git("git rev-parse --verify main") ? "main" : git("git rev-parse --verify origin/main") ? "origin/main" : "";
  const diff = base ? git(`git diff --name-only ${base}...HEAD`) : "";
  const working = git("git status --porcelain").split("\n").filter(Boolean).map((l) => l.slice(3).trim());
  return { base, files: [...new Set([...diff.split("\n"), ...working].filter(Boolean))] };
}

const rel = (f) => relative(ROOT, f).split(sep).join("/");
const changed = changedFiles();
const targets = CHANGED_ONLY
  ? changed.files.filter((f) => /^src\/.*\.(tsx?|css)$/.test(f)).map((f) => join(ROOT, f))
  : walk(join(ROOT, "src"));

// La app móvil: solo el margen de la pantalla. Las demás reglas miran `src/`.
const MOBILE = /^apps\/mobile\/src\/(?!demos\/).*\.tsx$/;
const MOBILE_SRC = join(ROOT, "apps/mobile/src");
const mobileFiles = CHANGED_ONLY ? changed.files.map((f) => join(ROOT, f)) : existsSync(MOBILE_SRC) ? walk(MOBILE_SRC) : [];
for (const full of mobileFiles) {
  const file = rel(full);
  if (!MOBILE.test(file) || file.includes(".test.") || !existsSync(full)) continue;
  for (const { line, message } of looseScreenMargins(readFileSync(full, "utf8"))) add(file, line, "margen-suelto", message, "warn");
}

for (const full of targets) {
  const file = rel(full);
  let text;
  try {
    text = readFileSync(full, "utf8");
  } catch {
    continue;
  }
  const lines = text.split("\n");
  const isCss = file.endsWith(".css");
  const isProduct = /^src\/(features|app)\//.test(file);

  lines.forEach((line, i) => {
    const n = i + 1;
    if (!isCss && FOREIGN_UI.some((re) => re.test(line))) add(file, n, "libreria-ajena", RULE_MESSAGES["libreria-ajena"]);
    if (!allowed(file, ALLOW.color) && RAW_COLOR.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line)) add(file, n, "color-a-mano", RULE_MESSAGES["color-a-mano"]);
    if (!isCss && !allowed(file, ALLOW.palette) && RAW_PALETTE.test(line)) add(file, n, "paleta-cruda", `Paleta cruda de Tailwind (${line.match(RAW_PALETTE)[0]}). Usa el token semántico.`);
    if (!isCss && !allowed(file, ALLOW.fontSize) && RAW_FONT_SIZE.test(line)) add(file, n, "letra-a-mano", RULE_MESSAGES["letra-a-mano"]);
    if (!isCss && !allowed(file, ALLOW.z) && RAW_Z.test(line)) add(file, n, "z-a-mano", RULE_MESSAGES["z-a-mano"]);
    if (!isCss && !allowed(file, ALLOW.svg) && RAW_SVG.test(line)) add(file, n, "svg-pegado", RULE_MESSAGES["svg-pegado"]);
  });

  // El ancho lo pone el marco (`AdminShell config={{ contentWidth }}`) o
  // `PageShell`. Una pantalla que se inventa su propio tope rompe el ritmo
  // del producto en cuanto alguien cambia el del marco. Los anchos pequeños
  // (un campo, una card) no son topes de página y no cuentan.
  if (isProduct) {
    lines.forEach((line, i) => {
      const match = line.match(/\bmax-w-(?:\[(\d{3,4})px\]|(4xl|5xl|6xl|7xl|screen-[a-z]+))/);
      if (!match) return;
      if (match[1] && Number(match[1]) < 600) return;
      add(file, i + 1, "ancho-a-mano", `Ancho máximo fijado a mano (${match[0]}). El ancho lo pone el marco (contentWidth) o PageShell.`);
    });
  }
}

/*
 * --- Eliminar se pinta como eliminar. --- Un botón con la papelera (Trash… o el icono «delete»/«trash» del
 * registro) es una acción destructiva y va con `variant="destructive"` (o, si es solo texto o icono, en
 * `text-destructive`). Pintado como uno normal, se confunde con «editar» o «agregar».
 */
const DELETE_ICON = /<Trash\w*\b|<ThemaIcon[^>]*\bname=["'](?:delete|trash)["']/;
for (const full of targets) {
  const file = rel(full);
  if (!file.endsWith(".tsx") || /\.test\.tsx$/.test(file) || file === "src/components/ui/button.tsx") continue;
  const text = readFileSync(full, "utf8");
  let at = 0;
  while ((at = text.indexOf("<Button", at)) !== -1) {
    if (!/[\s>]/.test(text[at + 7] ?? "")) {
      at += 7;
      continue;
    }
    let depth = 0;
    let end = at + 7;
    for (; end < text.length; end++) {
      const c = text[end];
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
    }
    const open = text.slice(at, end + 1);
    const body = open.endsWith("/>") ? "" : text.slice(end + 1, text.indexOf("</Button>", end));
    if (DELETE_ICON.test(body) && !/variant=["']destructive["']|variant=\{|text-destructive/.test(open)) {
      add(file, text.slice(0, at).split("\n").length, "eliminar-sin-rojo", 'Botón de eliminar pintado como uno normal. Usa variant="destructive".');
    }
    at = end + 1;
  }
}

/*
 * --- Botones cortos. --- El texto de un botón (o el que se lee en el disparador de un filtro:
 * `placeholder` de DateRangePicker, SingleSelect…) no pasa de BUTTON_MAX caracteres. Un botón es una
 * etiqueta, no una frase: «Fecha de contacto», no «Contactados: cualquier fecha». Lo que sobre va en
 * el `aria-label`, en un tooltip o en la descripción de la sección. En el disparador de un filtro es
 * error; en el texto de un `<Button>` avisa por ahora (hay ~20 heredados, casi todos en la reserva).
 */
const BUTTON_MAX = 24;
const esMessages = new Map();
for (const full of walk(join(ROOT, "src/app/i18n"))) {
  if (!/(^|[./])es\.ts$/.test(full)) continue;
  for (const m of readFileSync(full, "utf8").matchAll(/^\s*"([\w.-]+)":\s*"((?:[^"\\]|\\.)*)"/gm)) esMessages.set(m[1], m[2]);
}
/* Lo que el botón muestra: `{t("clave")}` como hijo directo y el texto suelto (sin otras etiquetas ni expresiones). */
const shown = (body) => {
  const out = [];
  for (const m of body.matchAll(/\{\s*t\(\s*["']([\w.-]+)["']\s*\)\s*\}/g)) if (esMessages.has(m[1])) out.push(esMessages.get(m[1]));
  const literal = body.replace(/<[A-Za-z][^>]*?\/>/g, " ").replace(/\{[^{}]*\}/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (literal && !/[{}<>=;()]/.test(literal)) out.push(literal);
  return out;
};
/* Fin de una etiqueta de apertura saltando las llaves (un `=>` dentro de un onClick no la cierra). */
const tagEnd = (text, from) => {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0) return i;
  }
  return text.length;
};
for (const full of targets) {
  const file = rel(full);
  if (!file.endsWith(".tsx") || /\.test\.tsx$/.test(file) || file.startsWith("src/docs/")) continue;
  const text = readFileSync(full, "utf8");
  const report = (index, label, level = "error") =>
    add(file, text.slice(0, index).split("\n").length, "boton-largo", `«${label}» (${label.length}) no cabe en un botón: máximo ${BUTTON_MAX} caracteres.`, level);
  let at = 0;
  while ((at = text.indexOf("<Button", at)) !== -1) {
    if (!/[\s>]/.test(text[at + 7] ?? "")) {
      at += 7;
      continue;
    }
    const end = tagEnd(text, at + 7);
    if (text[end - 1] !== "/") {
      const close = text.indexOf("</Button>", end);
      const body = close === -1 ? "" : text.slice(end + 1, close);
      if (!body.includes("<Button")) for (const label of shown(body)) if (label.length > BUTTON_MAX) report(at, label, "warn");
    }
    at = end + 1;
  }
  for (const m of text.matchAll(/<(?:DateRangePicker|DatePicker|SingleSelect|MultiSelect|QueueDateFilter)\b[^>]*?\bplaceholder=(?:\{t\(\s*["']([\w.-]+)["']\s*\)\}|["']([^"']+)["'])/g)) {
    const label = m[1] ? esMessages.get(m[1]) : m[2];
    if (label && label.length > BUTTON_MAX) report(m.index, label);
  }
}

/*
 * --- Una descripción, una línea. --- La que va bajo un título (página, sección, tarjeta, cajón, modal, gráfica,
 * opción) lleva `lg:line-clamp-1`. Quedan fuera lo que se lee entero para decidir o para salir de un apuro
 * (confirmaciones, vacíos, avisos, entrar con código), lo que es contenido (novedades, hitos, hallazgos de Clipper) y la
 * ayuda de un campo; y la reserva y el centro de ayuda, que son del cliente y se leen.
 */
const FULL_DESCRIPTION = [
  /^src\/features\/booking\//,
  /^src\/help\//,
  /^src\/features\/auth\//,
  /^src\/components\/(forms\/Field|date\/DatePicker|date\/DateRangePicker|range\/RangeSlider)\.tsx$/,
  /^src\/components\/ui\/(alert|alert-dialog|command)\.tsx$/,
  /^src\/components\/overlays\/ConfirmDialog\.tsx$/,
  /^src\/components\/action-rail\/(ConfirmActionPopover|SheetActionRow)\.tsx$/,
  /^src\/components\/feedback\/(?!AttentionCenter)/,
  /^src\/components\/upload\/(UploadZone|FileUpload|ImportCsvPanel)\.tsx$/,
  /^src\/components\/data-display\/(Timeline|Kanban)\.tsx$/,
  /^src\/components\/ai-interaction\//,
  /^src\/components\/(ai\/AIInsightCard|chat\/ChatQuestionCard|feedback-loop\/GuidedTour|templates\/TemplateCatalogDrawer)\.tsx$/,
  /^src\/components\/app-shell\/(NotificationList|NewsMenu|AppSidebar)\.tsx$/,
];
for (const full of targets) {
  const file = rel(full);
  if (!/^src\/(components|features|app)\//.test(file) || !file.endsWith(".tsx") || /\.test\.tsx$/.test(file) || allowed(file, FULL_DESCRIPTION)) continue;
  for (const { line } of longDescriptions(readFileSync(full, "utf8"))) add(file, line, "descripcion-larga", "Una descripción va en una línea: añade `lg:line-clamp-1`. El texto completo sale solo en el tooltip.");
}

/*
 * --- Las acciones de una pantalla, en la barra o en pantalla. --- Quien mira elige dónde las quiere (Personalización
 * y ajustes de la barra) y tienen que ser las mismas en los dos sitios. `ScreenActions` (@/components/app-shell) lo
 * resuelve solo; una pantalla que monta la barra a mano (`<ShellRailSlot>` con `<DataListActionRail>`) tiene que
 * pintar las mismas con `ScreenHeaderActions` cuando no va en la barra, o se quedan sin acciones.
 */
for (const full of targets) {
  const file = rel(full);
  if (!file.startsWith("src/features/") || !file.endsWith(".tsx") || /\.test\.tsx$/.test(file)) continue;
  const text = readFileSync(full, "utf8");
  const at = text.search(/<ShellRailSlot>\s*<DataListActionRail\b/);
  if (at !== -1 && !text.includes("ScreenHeaderActions")) {
    add(file, text.slice(0, at).split("\n").length, "barra-sin-pantalla", "Barra montada a mano: en modo «en pantalla» sus acciones desaparecen. Usa <ScreenActions> de @/components/app-shell.");
  }
}

/* --- Iconos: un nombre que no está en el registro cae al fallback sin avisar. --- */
try {
  const registry = readFileSync(join(ROOT, "src/icons/iconRegistry.ts"), "utf8");
  const body = registry.slice(registry.indexOf("iconRegistry"));
  const known = new Set([...body.matchAll(/^\s*(?:"([a-z0-9-]+)"|([a-zA-Z][\w]*))\s*:/gm)].map((m) => m[1] ?? m[2]));
  if (known.size > 5) {
    for (const full of targets) {
      const file = rel(full);
      if (file.endsWith(".css") || file.startsWith("src/icons/") || allowed(file, ALLOW.iconName)) continue;
      const text = readFileSync(full, "utf8");
      const lines = text.split("\n");
      lines.forEach((line, i) => {
        for (const match of line.matchAll(/<ThemaIcon[^>]*?\bname=["']([^"'{]+)["']/g)) {
          if (!known.has(match[1])) add(file, i + 1, "icono-desconocido", `«${match[1]}» no está en src/icons/iconRegistry.ts: se pintaría el icono de reserva sin avisar.`);
        }
      });
    }
  }
} catch {
  /* sin registro legible, nada que validar */
}

/* --- Pantallas muertas: una página de un dominio que nadie enruta. --- */
if (!CHANGED_ONLY) {
  let routing = "";
  for (const routeFile of ["src/app/lazyPages.ts", "src/app/router.tsx"]) {
    try {
      routing += readFileSync(join(ROOT, routeFile), "utf8");
    } catch {
      /* el proyecto puede enrutar de otra forma */
    }
  }
  if (routing) {
    for (const full of targets) {
      const file = rel(full);
      const match = file.match(/^src\/features\/[^/]+\/([A-Z]\w*Page)\.tsx$/);
      if (match && !routing.includes(match[1])) {
        add(file, 1, "pantalla-sin-ruta", `${match[1]} no aparece en lazyPages.ts ni en router.tsx: nadie puede llegar a ella.`, "warn");
      }
    }
  }
}

for (const file of changed.files) {
  if (PROTECTED.some((re) => re.test(file))) add(file, 0, "archivo-protegido", `Archivo protegido cambiado${changed.base ? ` respecto a ${changed.base}` : ""}. Lo aprueba ingeniería.`, "warn");
}

/*
 * --- Voz de los textos. --- Cada cadena, en español y en inglés, de los catálogos (`src/app/i18n`, `src/i18n/messages`)
 * se repasa con `reviewEntry` de `lib/voice.mjs`, la misma revisión de la doc y de `revisar_texto`: el
 * momento sale de la clave (`*.action.*` es un botón, `*.error` un error) y las excepciones con nombre
 * (`VOICE_EXCEPTIONS`) se respetan. Bloquea solo `BLOCKING_RULES` («usted», botón genérico o largo,
 * emojis); lo demás avisa y dice dónde lo explica la doc. «Botón sin verbo» no corre aquí: las claves
 * `action.*` también nombran entradas de menú («Lista de espera»), que con razón son sustantivos.
 */
const VOICE_SKIP = new Set(["boton-verbo"]);
// Los catálogos de los dos idiomas: `es.ts`, `en.ts`, `*.es.ts` y `*.en.ts`. Cada uno con su voz (`localeForFile`).
const VOICE_FILE = /^src\/(app\/i18n\/(?:.*[./])?(es|en)\.ts|i18n\/messages\/(es|en)\.ts)$/;
for (const full of targets) {
  const file = rel(full);
  if (!VOICE_FILE.test(file)) continue;
  const text = readFileSync(full, "utf8");
  for (const m of text.matchAll(/^\s*"([\w.-]+)":\s*"((?:[^"\\]|\\.)*)"/gm)) {
    const line = text.slice(0, m.index).split("\n").length + 1;
    for (const finding of reviewEntry(m[1], m[2], { file })) {
      if (VOICE_SKIP.has(finding.rule)) continue;
      const where = finding.guide ? ` (Voz y tono › ${finding.guide.label})` : "";
      const level = finding.level === "error" && !WARN_ONLY ? "error" : "warn";
      findings.push({ file, line, rule: `voz/${finding.rule}`, message: `${m[1]}: ${finding.message}${where}`, level });
    }
  }
}

/* --- Catálogo viejo: el registro cambió y `ai-tools/` no se regeneró. --- */
// No pasa por `add`: no es deuda heredada, así que es error también fuera de producto.
const CATALOG_FILE = "ai-tools/catalog.json";
const staleCatalog = (message) =>
  findings.push({ file: CATALOG_FILE, line: 0, rule: "catalogo-viejo", message, level: WARN_ONLY ? "warn" : "error" });
try {
  const { sourceHash } = JSON.parse(readFileSync(join(ROOT, CATALOG_FILE), "utf8"));
  if (sourceHash !== catalogSourceHash(ROOT)) {
    staleCatalog("El registro, los iconos o los tokens cambiaron y el catálogo no. Corre `npm run catalog`.");
  }
} catch (error) {
  staleCatalog(`No se pudo leer el catálogo (${error.message}). Corre \`npm run catalog\`.`);
}

/* --- Mapa viejo: cambió una ruta, un export o un endpoint y `CODEMAP.md` no. --- */
let codemap = null;
try {
  codemap = await import("./generate-codemap.mjs");
} catch {
  /* sin dependencias instaladas no hay parser de TypeScript: la regla se salta */
}
if (codemap) {
  let onDisk = "";
  try {
    onDisk = readFileSync(join(ROOT, codemap.CODEMAP_FILE), "utf8");
  } catch {
    /* si no existe, la comparación de abajo lo reporta */
  }
  if (onDisk !== codemap.buildCodemap(ROOT)) {
    findings.push({ file: codemap.CODEMAP_FILE, line: 0, rule: "mapa-viejo", message: "Cambió una ruta, un export o un endpoint y el mapa no. Corre `npm run codemap`.", level: WARN_ONLY ? "warn" : "error" });
  }
}

/* --- Matriz móvil: cada pieza del catálogo dice cómo llega a la app y a la web chica. --- */
{
  const run = spawnSync(process.execPath, [join(ROOT, "scripts/movil-matriz.mjs"), "--check"], { encoding: "utf8" });
  if (run.status !== 0) {
    const detail = (run.stderr || run.stdout || "").trim().split("\n").slice(0, 4).join(" ");
    findings.push({ file: "docs/movil/MATRIZ.md", line: 0, rule: "matriz-movil", message: `${detail} Clasifica la pieza en scripts/lib/movilClasificacion.mjs y corre \`npm run movil:matriz\`.`, level: "warn" });
  }
}

/* --- Clases sin efecto: Tailwind ignora lo que no conoce y nadie se entera. --- */
let deadClasses = null;
try {
  const ts = (await import("typescript")).default;
  const { classLiterals, createDeadClassTest } = await import("./lib/dead-classes.mjs");
  deadClasses = { ts, classLiterals, isDead: await createDeadClassTest(ROOT) };
} catch (error) {
  if (error.code !== "ERR_MODULE_NOT_FOUND" && error.code !== "MODULE_NOT_FOUND") throw error;
  /* sin dependencias instaladas no hay con qué comprobarlo: la regla se salta */
}
if (deadClasses) {
  for (const full of targets) {
    const file = rel(full);
    if (!file.endsWith(".tsx") || file.endsWith(".test.tsx")) continue;
    let text;
    try {
      text = readFileSync(full, "utf8");
    } catch {
      continue;
    }
    for (const literal of deadClasses.classLiterals(deadClasses.ts, file, text)) {
      for (const name of literal.text.split(/\s+/).filter(Boolean)) {
        if (!deadClasses.isDead(name)) continue;
        // No pasa por `add`: en el sistema también es error, una clase así nunca hace lo que dice.
        findings.push({ file, line: literal.line, rule: "clase-sin-efecto", message: `«${name}» no genera ningún estilo en Tailwind 3. Corrígela o quítala.`, level: WARN_ONLY ? "warn" : "error" });
      }
    }
  }
}

/*
 * --- Voz del texto escrito fuera del catálogo. --- Lo que lee alguien en componentes, datos de demo y la
 * doc (fichas, guías) también es la voz: se lee con `proseStrings` (`lib/ui-literals.mjs`) y se revisa
 * con `reviewText` en el idioma que delatan sus palabras, como botón si va dentro de un `<…Button>`.
 * Quedan fuera los catálogos (bloque anterior), lo legal (`src/features/legal`: lo redacta legal, con
 * frases largas y «solicitud» a propósito), la guía de ayuda (describe producción), las pruebas y las lecciones de lo que no va (`bad:`, `before:`,
 * `voz-ignora`). Bloquea lo mismo que en los catálogos; lo demás avisa.
 */
const PROSE_SCOPE = /^src\/.*\.(ts|tsx)$/;
// `src/help/guides.ts` cuenta pantallas de producción (dash.barberlytics.com) con sus palabras de hoy: no se corrige aquí.
const PROSE_SKIP = /^src\/(app\/i18n|i18n|features\/legal)\/|^src\/help\/guides\.ts$|\.(test|spec|d)\.tsx?$|^src\/test\//;
if (deadClasses) {
  const { proseStrings, guessLocale } = await import("./lib/ui-literals.mjs");
  const { reviewText, BLOCKING_RULES, RULE_GUIDE } = await import("./lib/voice.mjs");
  for (const full of targets) {
    const file = rel(full);
    if (!PROSE_SCOPE.test(file) || PROSE_SKIP.test(file)) continue;
    for (const prose of proseStrings(deadClasses.ts, file, readFileSync(full, "utf8"))) {
      const locale = guessLocale(prose.text);
      if (!locale) continue;
      for (const finding of reviewText(prose.text, { locale, moment: prose.button ? "boton" : undefined })) {
        if (VOICE_SKIP.has(finding.rule)) continue;
        const guide = RULE_GUIDE[finding.rule];
        const where = guide ? ` (Voz y tono › ${guide.label})` : "";
        const level = BLOCKING_RULES.includes(finding.rule) && !WARN_ONLY ? "error" : "warn";
        findings.push({ file, line: prose.line, rule: `voz/${finding.rule}`, message: `«${prose.text.slice(0, 60)}${prose.text.length > 60 ? "…" : ""}»: ${finding.message}${where}`, level });
      }
    }
  }
}

/*
 * --- Texto suelto. --- Lo que lee la gente en `src/features`, `src/app` y `src/help` va por `t()`: fuera
 * del catálogo no lo revisa la voz ni se traduce. Error en producto (`add`); siglas, formatos y teclas
 * pasan (`lib/ui-literals.mjs`).
 */
const LITERAL_SCOPE = /^src\/(features|app|help)\/.*\.tsx$/;
if (deadClasses) {
  const { uiLiterals } = await import("./lib/ui-literals.mjs");
  for (const full of targets) {
    const file = rel(full);
    if (!LITERAL_SCOPE.test(file) || file.endsWith(".test.tsx")) continue;
    for (const literal of uiLiterals(deadClasses.ts, file, readFileSync(full, "utf8"))) {
      add(file, literal.line, "texto-suelto", `«${literal.text}»${literal.prop ? ` en ${literal.prop}` : ""} está escrito en el JSX. Pásalo al catálogo y léelo con t(): así lo revisa la voz y se traduce.`);
    }
  }
}

const errors = findings.filter((f) => f.level === "error");
const warns = findings.filter((f) => f.level === "warn");
const byFile = new Map();
for (const f of findings) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f]);

if (!QUIET || errors.length) {
  for (const [file, list] of [...byFile.entries()].sort()) {
    console.log(`\n${file}`);
    for (const f of list) console.log(`  ${f.level === "error" ? "✖" : "▲"} ${f.line ? `L${f.line} ` : ""}[${f.rule}] ${f.message}`);
  }
  console.log(`\ncheck: ${errors.length} error(es), ${warns.length} aviso(s) en ${targets.length} archivo(s)${CHANGED_ONLY ? " cambiados" : ""}.`);
}
process.exit(errors.length ? 1 : 0);
