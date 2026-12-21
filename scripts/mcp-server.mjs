#!/usr/bin/env node
/**
 * El servidor MCP de Vaho: deja que una IA que trabaja en otro proyecto (o en este) pregunte al sistema
 * sin leerse el catálogo entero. Solo lee; no escribe ni sale a la red.
 *
 *   claude mcp add vaho -- node "<ruta a este repo>/scripts/mcp-server.mjs"
 *
 * Responde con lo que haya en `ai-tools/` en ese momento: un `npm run catalog` se nota sin reiniciarlo.
 */
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { changesSince, findPiece, reviewCode, searchPieces } from "./lib/vahoTools.mjs";
import { CLASIFICACION } from "./lib/movilClasificacion.mjs";

// Cómo llega cada pieza a la app nativa: [id, clase, ola, esfuerzo, alcance, nota].
const MOVIL = new Map(CLASIFICACION.map((row) => [row[0], row]));
import { MOMENTS, RULE_GUIDE, momentForKey, reviewEntry, reviewText, voiceFor, voicePrompt } from "./lib/voice.mjs";

const DIR = resolve(import.meta.dirname, "../ai-tools");
const CATALOG = join(DIR, "catalog.json");
const MAX_RESULTS = 20;
const MAX_CODE = 100_000;

let cached = { stamp: 0, catalog: null };
function catalog() {
  const stamp = statSync(CATALOG).mtimeMs;
  if (stamp !== cached.stamp) cached = { stamp, catalog: JSON.parse(readFileSync(CATALOG, "utf8")) };
  return cached.catalog;
}

const reply = (text) => ({ content: [{ type: "text", text }] });
const failure = (text) => ({ ...reply(text), isError: true });
const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

const server = new McpServer(
  { name: "vaho", version: "1.0.0" },
  { instructions: "Vaho es el sistema de diseño de Barberlytics (React, Tailwind 3.4, Radix). Antes de escribir interfaz: buscar_piezas con lo que hay que resolver, ver_ficha de las que vayas a usar y, al terminar, revisar_codigo. Los textos que lee la gente pasan por revisar_texto." }
);

server.registerTool(
  "buscar_piezas",
  {
    title: "Buscar piezas",
    description: "Encuentra el componente que resuelve una necesidad. Escribe la necesidad, no el nombre: «elegir una hora», «avisar que no hay resultados».",
    inputSchema: { necesidad: z.string().min(2).describe("Lo que hay que resolver, en español"), limite: z.number().int().min(1).max(MAX_RESULTS).optional().describe("Cuántas devolver; 6 por defecto"), plataforma: z.enum(["web", "movil"]).optional().describe("«movil»: solo las piezas que van a la app de iOS y Android, con cómo es allí") },
    annotations: READ_ONLY,
  },
  ({ necesidad, limite, plataforma }) => {
    const all = searchPieces(catalog(), necesidad, plataforma === "movil" ? MAX_RESULTS : limite);
    const found = plataforma === "movil" ? all.filter((piece) => MOVIL.get(piece.id)?.[1] !== "web").slice(0, limite ?? 6) : all;
    if (found.length === 0) return reply("Ninguna pieza coincide. Prueba con otras palabras; si no existe, hay que proponerla al sistema, no dibujarla en la pantalla.");
    return reply(found.map((piece) => [`## ${piece.name} [${piece.id}]${piece.status === "stable" ? "" : ` (${piece.status})`}`, piece.description, ...(piece.choose?.when ?? []).map((when) => `- Cuándo: ${when}`), ...(plataforma === "movil" && MOVIL.has(piece.id) ? [`- En la app: ${MOVIL.get(piece.id)[5]}`] : []), piece.import].join("\n")).join("\n\n"));
  }
);

server.registerTool(
  "ver_ficha",
  {
    title: "Ver ficha",
    description: "La ficha completa de un componente: cuándo usarlo, qué usar en su lugar, props, guías y ejemplos.",
    inputSchema: { pieza: z.string().min(2).describe("Id o nombre: `data-list-block` o `DataListBlock`") },
    annotations: READ_ONLY,
  },
  ({ pieza }) => {
    const piece = findPiece(catalog(), pieza);
    if (piece) return reply(readFileSync(join(DIR, "components", `${piece.id}.md`), "utf8"));
    const near = searchPieces(catalog(), pieza, 3).map((item) => item.name);
    return failure(`No hay una pieza «${pieza}».${near.length > 0 ? ` ¿Buscabas ${near.join(", ")}?` : ""}`);
  }
);

server.registerTool(
  "revisar_codigo",
  {
    title: "Revisar código",
    description: "Repasa un archivo TSX contra el sistema: librerías ajenas, colores y letra a mano, iconos que no existen, valores de props que la pieza no admite y piezas viejas. No sustituye a TypeScript.",
    inputSchema: { codigo: z.string().min(1).max(MAX_CODE).describe("El contenido del archivo, con sus imports") },
    annotations: READ_ONLY,
  },
  ({ codigo }) => {
    const findings = reviewCode(catalog(), codigo);
    if (findings.length === 0) return reply("Sin hallazgos.");
    const errors = findings.filter((finding) => finding.level === "error").length;
    return reply([`${errors} errores y ${findings.length - errors} avisos.`, "", ...findings.map((finding) => `- L${finding.line} ${finding.level} [${finding.rule}] ${finding.message}`)].join("\n"));
  }
);

server.registerTool(
  "ver_cambios",
  {
    title: "Ver cambios",
    description: "Qué cambió en el sistema: piezas nuevas, piezas que cambiaron y lo que obliga a tocar código.",
    inputSchema: { desde: z.iso.date().optional().describe("Solo desde este día: 2026-12-01"), pieza: z.string().optional().describe("Solo los de esta pieza, por id o nombre") },
    annotations: READ_ONLY,
  },
  ({ desde, pieza }) => {
    const piece = pieza ? findPiece(catalog(), pieza) : null;
    if (pieza && !piece) return failure(`No hay una pieza «${pieza}».`);
    const days = changesSince(catalog(), { since: desde, pieceId: piece?.id });
    if (days.length === 0) return reply("No hay cambios.");
    return reply(days.map((day) => [`## ${day.iso}`, ...day.changes.map((change) => `- ${change.kind === "breaking" ? "Rompe · " : ""}${[change.title, change.body].filter(Boolean).join(" — ")}${change.action ? ` Qué hacer: ${change.action}` : ""}${change.pieces.length > 0 ? ` [${change.pieces.map((item) => item.name).join(", ")}]` : ""}`)].join("\n")).join("\n\n"));
  }
);

const MOMENT_IDS = MOMENTS.map((moment) => moment.id);

server.registerTool(
  "revisar_texto",
  {
    title: "Revisar texto",
    description: `Revisa un texto de la plataforma contra la voz de Barberlytics: vocabulario, palabras vetadas, tuteo, género, exclamaciones, largo, plurales a mano y, si dices el momento, sus reglas propias. Momentos: ${MOMENT_IDS.join(", ")}. Con la clave del catálogo (\`calendar.action.book\`) el momento sale de ella y se aplican las excepciones con nombre, como en \`npm run check\`. Con \`idioma: "en"\` revisa con la voz en inglés (la misma personalidad, sus propias palabras). Sin texto, devuelve el prompt de sistema de la voz en ese idioma.`,
    inputSchema: {
      texto: z.string().max(MAX_CODE).optional().describe("El texto tal como lo leerá la persona; vacío para recibir el prompt de la voz"),
      momento: z.enum(MOMENT_IDS).optional().describe("Dónde aparece: error, exito, boton, borrar…"),
      clave: z.string().max(200).optional().describe("La clave del catálogo, si el texto vive en uno: el momento sale de ella"),
      idioma: z.enum(["es", "en"]).optional().describe("El idioma del texto; español por omisión"),
    },
    annotations: READ_ONLY,
  },
  ({ texto, momento, clave, idioma = "es" }) => {
    if (!texto?.trim()) return reply(voicePrompt(idioma));
    const momentId = momento ?? (clave ? momentForKey(clave) : undefined);
    const findings = clave && !momento ? reviewEntry(clave, texto, { locale: idioma }) : reviewText(texto, { moment: momentId, locale: idioma }).map((finding) => ({ ...finding, guide: RULE_GUIDE[finding.rule] }));
    const moment = voiceFor(idioma).moments.find((item) => item.id === momentId);
    const hint = moment ? `\n\nEn «${moment.name}»: ${moment.formula}\nAntes: ${moment.before}\nDespués: ${moment.after}` : "";
    if (findings.length === 0) return reply(`Sin hallazgos.${hint}`);
    const count = findings.length === 1 ? "1 hallazgo" : `${findings.length} hallazgos`;
    return reply([`${count}:`, "", ...findings.map((finding) => `- ${finding.level} [${finding.rule}] ${finding.message}${finding.guide ? ` (Voz y tono › ${finding.guide.label})` : ""}`)].join("\n") + hint);
  }
);

await server.connect(new StdioServerTransport());
