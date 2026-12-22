#!/usr/bin/env node
/**
 * Vaho en móvil · la matriz de paridad.
 *
 * Cruza `ai-tools/catalog.json` con `scripts/lib/movilClasificacion.mjs` y escribe
 * `docs/movil/MATRIZ.md`. Falla si una pieza del catálogo no está clasificada, si sobra una
 * clasificación, si una dependencia no existe o si un valor no es válido.
 *
 *   npm run movil:matriz            # regenera
 *   npm run movil:matriz -- --check # solo comprueba que está al día (no escribe)
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { CLASIFICACION, SIN_PIEZA_PROPIA, SOLO_MOVIL, WEB_COMPACTA } from "./lib/movilClasificacion.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs/movil/MATRIZ.md");
const CHECK_ONLY = process.argv.includes("--check");

const CLASES = {
  igual: "Igual",
  transforma: "Se transforma",
  nativa: "Nativa del sistema",
  web: "Solo web",
  movil: "Solo móvil (nueva)",
};
const OLAS = {
  A: "Esqueleto",
  B: "Primitivos",
  C: "Formularios",
  D: "Listas",
  E: "Fechas y agenda",
  F: "Datos y gráficas",
  G: "Paneles y bloques",
  H: "IA y chat",
  I: "Solo móvil",
  J: "Atmósfera",
  núcleo: "Lógica compartida (fase 2)",
  "—": "No va a móvil",
};
const ESFUERZOS = ["S", "M", "L", ""];
const APPS = { p: "plataforma", r: "reserva" };
const NEEDS_WEB_COMPACT = new Set(["nativa", "web", "movil"]);

const catalog = JSON.parse(readFileSync(join(ROOT, "ai-tools/catalog.json"), "utf8"));
const byId = new Map(catalog.components.map((c) => [c.id, c]));

function validate() {
  const errors = [];
  const seen = new Set();
  const rows = [...CLASIFICACION, ...SOLO_MOVIL];
  const known = new Set([...byId.keys(), ...SOLO_MOVIL.map((r) => r[0])]);

  for (const [id, clase, ola, esfuerzo, apps, nota, deps = []] of rows) {
    if (seen.has(id)) errors.push(`«${id}» está clasificada dos veces`);
    seen.add(id);
    if (!(clase in CLASES)) errors.push(`«${id}»: clase desconocida «${clase}»`);
    if (!(ola in OLAS)) errors.push(`«${id}»: ola desconocida «${ola}»`);
    if (!ESFUERZOS.includes(esfuerzo)) errors.push(`«${id}»: esfuerzo desconocido «${esfuerzo}»`);
    if ([...apps].some((a) => !(a in APPS))) errors.push(`«${id}»: alcance desconocido en «${apps}»`);
    if (NEEDS_WEB_COMPACT.has(clase) && !WEB_COMPACTA[id]) errors.push(`«${id}» (${clase}): falta decir qué hace la web en pantalla chica (WEB_COMPACTA)`);
    if (!nota) errors.push(`«${id}»: falta decir cómo es en móvil`);
    if ((clase === "web") !== (ola === "—")) errors.push(`«${id}»: solo web va en la ola «—», y la ola «—» es solo para solo web`);
    for (const dep of deps) if (!known.has(dep)) errors.push(`«${id}» depende de «${dep}», que no existe`);
  }
  for (const [id, none] of Object.entries(SIN_PIEZA_PROPIA)) {
    const row = rows.find((r) => r[0] === id);
    if (!row || row[1] === "web") errors.push(`SIN_PIEZA_PROPIA tiene «${id}», que no va a la app`);
    if (!("en" in none)) continue;
    const target = rows.find((r) => r[0] === none.en);
    if (!target || target[1] === "web" || none.en in SIN_PIEZA_PROPIA) errors.push(`«${id}» se apoya en «${none.en}», que no tiene pieza en la app`);
  }
  for (const [id] of CLASIFICACION) if (!byId.has(id)) errors.push(`«${id}» está clasificada pero ya no está en el catálogo`);
  for (const id of Object.keys(WEB_COMPACTA)) if (!seen.has(id)) errors.push(`WEB_COMPACTA tiene «${id}», que no está clasificada`);
  for (const id of byId.keys()) if (!seen.has(id)) errors.push(`«${id}» está en el catálogo y le falta su clasificación en scripts/lib/movilClasificacion.mjs`);
  return errors;
}

const cell = (text) => String(text).replace(/\|/g, "\\|");
const appsLabel = (apps) => [...apps].map((a) => APPS[a]).join(", ") || "—";
const webCompact = (id, clase) => WEB_COMPACTA[id] ?? (clase === "igual" ? "Igual" : "Como en la app");

function countBy(rows, key) {
  const out = {};
  for (const row of rows) out[key(row)] = (out[key(row)] ?? 0) + 1;
  return out;
}

function render() {
  const all = [...CLASIFICACION, ...SOLO_MOVIL];
  const going = all.filter((r) => r[1] !== "web");
  const lines = [];
  const push = (...l) => lines.push(...l);

  push(
    "# Vaho en móvil · matriz de paridad",
    "",
    "Generada con `npm run movil:matriz` desde `ai-tools/catalog.json` y `scripts/lib/movilClasificacion.mjs`.",
    "No se edita a mano: se corrige la clasificación y se regenera. Plan en `docs/MOVIL_PLAN.md`.",
    "",
    "Es la **primera pasada** (fase 1): una clase y una ola por pieza para medir el trabajo y ordenarlo.",
    "Cada decisión vale para **dos alcances**: la app nativa (iOS y Android) y la web en pantalla chica",
    "(tableta y teléfono). La plataforma es **una sola app para todos los roles**: cada rol ve lo que sus",
    "permisos dejan, igual que en web.",
    "La ficha de investigación de cada pieza (`docs/movil/piezas/<id>.md`, fase 4) puede cambiarla.",
    "",
    "## Resumen",
    "",
    `**${byId.size} piezas del catálogo** y **${SOLO_MOVIL.length} nuevas solo de móvil**.`,
    "",
    "| Clase | Piezas |",
    "|---|---|",
  );
  const byClase = countBy(all, (r) => r[1]);
  for (const [k, label] of Object.entries(CLASES)) push(`| ${label} | ${byClase[k] ?? 0} |`);

  push("", "### Por ola", "", "| Ola | Qué | Piezas | S | M | L |", "|---|---|---|---|---|---|");
  for (const [ola, label] of Object.entries(OLAS)) {
    if (ola === "—") continue;
    const rows = all.filter((r) => r[2] === ola);
    const e = countBy(rows, (r) => r[3]);
    push(`| ${ola} | ${label} | ${rows.length} | ${e.S ?? 0} | ${e.M ?? 0} | ${e.L ?? 0} |`);
  }
  push("", "S: horas · M: un par de días · L: una semana o más, con investigación larga.");

  const withoutPiece = Object.entries(SIN_PIEZA_PROPIA);
  push("", `### Sin pieza propia (${withoutPiece.length})`, "", "Van a la app, pero no hay que construirlas: otra hace su papel o nadie las usa todavía.", "", "| Pieza | En la app |", "|---|---|");
  for (const [id, none] of withoutPiece) push(`| \`${id}\` | ${"en" in none ? `Usa \`${none.en}\`` : `${none.espera}; se construye cuando una pantalla la pida`} |`);

  push("", "### Por alcance", "", "Plataforma: la app de todos los roles. Reserva: la del cliente (hoy `src/booking-app`).", "", "| Alcance | Piezas | Solo ese |", "|---|---|---|");
  for (const [k, label] of Object.entries(APPS)) {
    const rows = going.filter((r) => r[4].includes(k));
    const only = rows.filter((r) => r[4] === k);
    push(`| ${label} | ${rows.length} | ${only.length} |`);
  }
  const none = going.filter((r) => r[4] === "");
  if (none.length) push("", `Sin alcance que la pida todavía: ${none.map((r) => `\`${r[0]}\``).join(", ")}.`);

  for (const [ola, label] of Object.entries(OLAS)) {
    if (ola === "—") continue;
    const rows = all.filter((r) => r[2] === ola);
    if (!rows.length) continue;
    push("", `## Ola ${ola} · ${label}`, "", "| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |", "|---|---|---|---|---|---|---|---|");
    for (const [id, clase, , esfuerzo, apps, nota, deps = []] of rows) {
      const entry = byId.get(id);
      const name = entry ? `${entry.name} \`${id}\`` : `**${id}** (nueva)`;
      push(`| ${name} | ${entry?.group ?? "—"} | ${CLASES[clase]} | ${esfuerzo} | ${appsLabel(apps)} | ${cell(nota)} | ${cell(webCompact(id, clase))} | ${deps.map((d) => `\`${d}\``).join(", ")} |`);
    }
  }

  const web = CLASIFICACION.filter((r) => r[1] === "web");
  push("", `## Solo web (${web.length})`, "", "No tienen versión en la app nativa. Si la app la necesita, se reclasifica. En la web en pantalla chica se resuelven así:", "", "| Pieza | Familia | Por qué no va a la app | En web, pantalla chica |", "|---|---|---|---|");
  for (const [id, clase, , , , nota] of web) push(`| ${byId.get(id).name} \`${id}\` | ${byId.get(id).group} | ${cell(nota)} | ${cell(webCompact(id, clase))} |`);

  return `${lines.join("\n")}\n`;
}

const errors = validate();
if (errors.length) {
  console.error(`La matriz móvil no cuadra (${errors.length}):`);
  for (const e of errors) console.error(`  · ${e}`);
  process.exit(1);
}

const content = render();
if (CHECK_ONLY) {
  let current = "";
  try {
    current = readFileSync(OUT, "utf8");
  } catch {
    /* no existe todavía */
  }
  if (current !== content) {
    console.error("docs/movil/MATRIZ.md está vieja: corre `npm run movil:matriz`.");
    process.exit(1);
  }
  console.log("Matriz móvil al día.");
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, content);
  console.log(`Matriz móvil escrita: ${CLASIFICACION.length} piezas del catálogo + ${SOLO_MOVIL.length} solo móvil → docs/movil/MATRIZ.md`);
}
