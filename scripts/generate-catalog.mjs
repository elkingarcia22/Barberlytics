#!/usr/bin/env node
/**
 * npm run catalog — el catálogo de componentes que lee la IA.
 *
 * Carga el registro de la documentación (`src/docs/registry`) con el servidor
 * de Vite en modo SSR, así se ejecuta el mismo TypeScript que ve la doc y no
 * hay una segunda fuente que mantener. Escribe tres niveles, del más barato
 * de leer al más caro:
 *   ai-tools/CATALOG.md           — el índice: una línea por componente (qué es
 *                                   y de dónde se importa), guías, fundamentos e
 *                                   iconos. Es lo único que se lee entero.
 *   ai-tools/components/<id>.md   — la ficha de un componente: props, guías,
 *                                   relacionados y todos sus ejemplos. Se abre
 *                                   solo la de la pieza que se va a usar.
 *   ai-tools/catalog.json         — todo junto, para consultarlo con un script;
 *                                   no para leerlo de corrido.
 * Y dos que se publican con la web (ver `lib/vahoPublic.mjs`), junto a las fichas:
 *   ai-tools/llms.txt             — la portada para una IA que llega de fuera.
 *   ai-tools/CAMBIOS.md           — los cambios del sistema por día.
 *   ai-tools/VOZ.md               — la voz y el tono de los textos (de `lib/voice.mjs`).
 *   ai-tools/VOICE.md             — la misma voz en inglés.
 * La salida no lleva fecha: depende solo de las fuentes, y `sourceHash` deja
 * que `npm run check` avise cuando el catálogo quedó viejo.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "vite";
import { catalogSourceHash } from "./catalog-source.mjs";
import { voiceMarkdown } from "./lib/voice.mjs";

const ROOT = process.cwd();
const OUT = join(ROOT, "ai-tools");
const FICHAS = join(OUT, "components");
const SUMMARY_MAX = 140;

/** El catálogo se escribe en español, el idioma fuente de la doc. */
const text = (value) => (value && typeof value === "object" ? (value.es ?? value.en ?? "") : (value ?? ""));
const cell = (value) => value.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** La primera frase de la descripción, recortada: lo justo para elegir la pieza. */
function summary(description) {
  const first = description.split(/(?<=\.)\s/)[0].trim();
  return first.length > SUMMARY_MAX ? `${first.slice(0, SUMMARY_MAX - 1).trimEnd()}…` : first;
}

/** `import { A, B } from "@/x"` → `@/x`: el nombre ya está en la línea del índice. */
const importSource = (statement) => statement.match(/from\s+["']([^"']+)["']/)?.[1] ?? statement;

function ficha(c, groupLabel, groupProps) {
  const md = [`# ${c.name}${c.status !== "stable" ? ` (${c.status})` : ""}`, "", c.description, ""];
  md.push(`Familia: ${groupLabel} · Doc: \`${c.docs}\`${c.source ? ` · Fuente: \`${c.source}\`` : ""}`, "");
  md.push("```ts", c.import, "```", "");
  if (c.props.length) {
    md.push("## Props", "");
    for (const group of groupProps(c)) {
      if (group.title) md.push(`### ${group.isCode ? `\`${group.title}\`` : group.title}`, "");
      md.push("| Prop | Tipo | Default | Qué hace |", "|---|---|---|---|");
      for (const p of group.props) md.push(`| \`${p.name}\` | \`${cell(p.type)}\` | ${p.default ? `\`${cell(p.default)}\`` : ""} | ${cell(p.description)} |`);
      md.push("");
    }
  }
  if (c.choose) {
    md.push("## Cuándo usarlo", "");
    for (const when of c.choose.when) md.push(`- ${when}`);
    md.push("", "Es otra pieza si:", "");
    for (const { need, use } of c.choose.instead) md.push(`- ${need} → \`${use}\``);
    md.push("");
    if (c.choose.pitfalls.length) {
      md.push("Trampas:", "");
      for (const pitfall of c.choose.pitfalls) md.push(`- ${pitfall}`);
      md.push("");
    }
  }
  if (c.guidelines.do?.length || c.guidelines.dont?.length) {
    md.push("## Guías", "");
    for (const rule of c.guidelines.do ?? []) md.push(`- Sí: ${rule}`);
    for (const rule of c.guidelines.dont ?? []) md.push(`- No: ${rule}`);
    md.push("");
  }
  if (c.related.length) md.push(`Relacionados: ${c.related.join(", ")}`, "");
  if (c.examples.length) md.push("## Ejemplos", "");
  for (const ex of c.examples) {
    md.push(`### ${ex.title}`, "");
    if (ex.description) md.push(ex.description, "");
    md.push("```tsx", ex.code, "```", "");
  }
  if (c.recipes.length) md.push("## Con datos reales", "");
  for (const recipe of c.recipes) {
    md.push(`### ${recipe.title}`, "");
    if (recipe.description) md.push(recipe.description, "");
    for (const point of recipe.points) md.push(`- ${point}`);
    md.push("", "```tsx", recipe.code, "```", "");
  }
  return md.join("\n");
}

/** La portada que lee una IA desde fuera: las reglas que le tocan y cada ficha con su dirección. */
function llmsTxt({ groups, components, guides }) {
  const md = [
    "# Vaho",
    "",
    "> El sistema de diseño de Barberlytics: React 19, Tailwind 3.4 y Radix. Las piezas se importan de `@/components/<familia>`.",
    "",
    "Cada enlace de «Componentes» es una ficha en Markdown: cuándo usar la pieza, qué usar en su lugar, props y ejemplos. Abre solo las que vayas a usar.",
    "",
    "Reglas:",
    "",
    "- No se usa otra librería de interfaz ni de iconos. Los iconos son `<ThemaIcon name=\"…\" />`.",
    "- Colores, letra y capas salen del tema: `bg-primary`, `text-text-secondary`, `<Heading>`, `<Text>`. Nada de hex, paleta de Tailwind ni `text-[13px]`.",
    "- `className` coloca la pieza; no cambia su color, borde, radio ni letra.",
    "- Borrar pide confirmación y va con `variant=\"destructive\"`.",
    "- Los textos siguen la voz de Barberlytics: tú, una idea por frase, el siguiente paso y el vocabulario de `/vaho/voz.md`.",
    "",
    "## Para empezar",
    "",
    "- [Cambios](/vaho/cambios.md): qué piezas nacieron, cuáles cambiaron y qué rompe",
    "- [Voz y tono](/vaho/voz.md): cómo se escriben los textos de la plataforma, con el prompt para una IA",
    "- [Voice and tone](/vaho/voice.md): the same voice in English, with its own system prompt",
    "- [Documentación](/docs): la misma información con ejemplos vivos",
    "",
  ];
  for (const group of groups) {
    const list = components.filter((c) => c.group === group.id);
    if (!list.length) continue;
    md.push(`## Componentes: ${group.label}`, "");
    for (const c of list) md.push(`- [${c.name}](/vaho/components/${c.id}.md): ${summary(c.description)}`);
    md.push("");
  }
  md.push("## Optional", "", "Guías con ejemplos vivos; se leen en el navegador.", "");
  for (const g of guides) md.push(`- [${g.label}](${g.docs}): ${g.description}`);
  return md.join("\n") + "\n";
}

const server = await createServer({
  root: ROOT,
  configFile: join(ROOT, "vite.config.ts"),
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
  logLevel: "error",
});

try {
  const registry = await server.ssrLoadModule("/src/docs/registry/index.ts");
  const { groupProps } = await server.ssrLoadModule("/src/docs/registry/propGroups.ts");
  const guides = await server.ssrLoadModule("/src/docs/guidePages.ts");
  const foundations = await server.ssrLoadModule("/src/docs/foundationPages.ts");
  const icons = await server.ssrLoadModule("/src/icons/iconRegistry.ts");

  const changes = await server.ssrLoadModule("/src/docs/changes/changes.ts");
  const { changesMarkdown } = await server.ssrLoadModule("/src/docs/changes/changesMarkdown.ts");

  const groups = registry.DOC_GROUPS.map((g) => ({ id: g.id, label: text(g.label), description: text(g.description) }));
  const components = [...registry.ALL_ENTRIES]
    .sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name))
    .map((e) => ({
      id: e.id,
      name: e.name,
      group: e.group,
      description: text(e.description),
      import: e.importPath,
      source: e.sourcePath ?? null,
      status: e.status ?? "stable",
      tags: e.tags ?? [],
      props: (e.props ?? []).map((p) => ({ name: p.name, type: p.type, default: p.default ?? null, description: text(p.description) })),
      choose: e.choose ? { when: e.choose.when, instead: e.choose.instead, pitfalls: e.choose.pitfalls ?? [] } : null,
      guidelines: { do: (e.guidelines?.do ?? []).map(text), dont: (e.guidelines?.dont ?? []).map(text) },
      related: e.related ?? [],
      examples: e.examples.map((x) => ({ id: x.id, title: text(x.title), description: x.description ? text(x.description) : null, code: x.code })),
      recipes: (e.recipes ?? []).map((x) => ({ id: x.id, title: text(x.title), description: x.description ? text(x.description) : null, points: x.points, code: x.code })),
      docs: `/docs#/components/${e.id}`,
      ficha: `ai-tools/components/${e.id}.md`,
    }));

  const tokensCss = readFileSync(join(ROOT, "src/styles/tokens.css"), "utf8");
  const tokens = [...tokensCss.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gm)].map((m) => ({ name: m[1], value: m[2].trim() }));
  const iconNames = Object.keys(icons.iconRegistry ?? icons.ICON_REGISTRY ?? {}).sort();

  const catalog = {
    sourceHash: catalogSourceHash(ROOT),
    source: "src/docs/registry (npm run catalog)",
    rules: "AGENTS.md",
    groups,
    components,
    guides: guides.GUIDE_PAGES.map((g) => ({ id: g.id, section: g.section, label: text(g.label), description: text(g.description), docs: `/docs#/guides/${g.id}` })),
    foundations: foundations.FOUNDATION_PAGES.map((f) => ({ id: f.id, label: text(f.label), docs: `/docs#/foundations/${f.id}` })),
    icons: iconNames,
    tokens,
    changes: changes.changesByDay(registry.ALL_ENTRIES),
  };

  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");

  // Las fichas se regeneran desde cero: un componente borrado no deja la suya huérfana.
  rmSync(FICHAS, { recursive: true, force: true });
  mkdirSync(FICHAS, { recursive: true });
  const groupLabel = new Map(groups.map((g) => [g.id, g.label]));
  for (const c of components) writeFileSync(join(FICHAS, `${c.id}.md`), ficha(c, groupLabel.get(c.group) ?? c.group, groupProps));

  const md = [];
  md.push("# Catálogo de componentes Vaho", "", "Generado con `npm run catalog` desde `src/docs/registry`. No se edita a mano. Las reglas están en `AGENTS.md`.", "");
  md.push(`**${components.length} componentes** en ${groups.length} familias · ${iconNames.length} iconos en el registro · ${tokens.length} tokens.`, "");
  md.push("Este archivo es el índice: sirve para elegir la pieza. Antes de usarla, abre su ficha en `ai-tools/components/<id>.md` (props, guías y ejemplos); el `<id>` va entre corchetes en cada línea. No leas `catalog.json` entero: es el mismo contenido para consultarlo con un script.", "");
  md.push("**Textos:** antes de escribir o reescribir un texto de la plataforma, lee `ai-tools/VOZ.md` (voz, tono por momento, gramática y vocabulario); en inglés, `ai-tools/VOICE.md`.", "");
  md.push("## Guías", "");
  for (const g of catalog.guides) md.push(`- **${g.label}** (${g.section}) — ${g.description} → \`${g.docs}\``);
  md.push("", "## Fundamentos", "");
  for (const f of catalog.foundations) md.push(`- ${f.label} → \`${f.docs}\``);
  for (const group of groups) {
    const list = components.filter((c) => c.group === group.id);
    if (!list.length) continue;
    md.push("", `## ${group.label} · ${list.length}`, "", group.description, "");
    for (const c of list) md.push(`- **${c.name}** [${c.id}]${c.status !== "stable" ? ` (${c.status})` : ""} — ${summary(c.description)} \`${importSource(c.import)}\``);
  }
  md.push("", "## Iconos del registro", "", "`<ThemaIcon name=\"…\" />` · " + iconNames.join(", "), "");
  writeFileSync(join(OUT, "CATALOG.md"), md.join("\n"));
  writeFileSync(join(OUT, "llms.txt"), llmsTxt(catalog));
  writeFileSync(join(OUT, "CAMBIOS.md"), changesMarkdown(catalog.changes));
  writeFileSync(join(OUT, "VOZ.md"), voiceMarkdown("es"));
  writeFileSync(join(OUT, "VOICE.md"), voiceMarkdown("en"));
  console.log(`catalog: ${components.length} componentes, ${groups.length} familias, ${iconNames.length} iconos, ${tokens.length} tokens → ai-tools/`);
} finally {
  await server.close();
}
