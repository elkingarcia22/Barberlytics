import { baseDiffTexts } from "./diffRows";
import { PIECE_DIFFS, PIECE_REFERENCES } from "./diffs";
import { mobileInfo } from "./mobilePlatform";
import { nativeAiBrief } from "./nativeImplementations";

/**
 * La ficha de la app en Markdown, para pegarla en otra IA: la misma estructura que la de la web
 * (`/vaho/components/<id>.md`) pero con lo de iOS y Android. Toda pieza la tiene: si aún no está en
 * la app, lo dice y cuándo llega (voz › «Nada vacío»).
 */
const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");

export function mobileMarkdown(id: string, name: string, webImport: string): string | undefined {
  const info = mobileInfo(id);
  if (!info) return undefined;
  const native = info.native;
  const rows = [...(PIECE_DIFFS[id] ?? []), ...baseDiffTexts(info, webImport, !(PIECE_DIFFS[id]?.length))];
  const state = rows.find((row) => row.label === "Estado")?.app ?? "";
  return [
    `# ${name} en la app (iOS y Android)`,
    "",
    `> ${state}`,
    "",
    "## Import",
    "",
    native ? ["```tsx", native.importPath, "```", "", `Archivo: \`${native.sourcePath}\``].join("\n") : rows.find((row) => row.label === "Import")?.app ?? "",
    "",
    "## Qué cambia frente a la web",
    "",
    "| Aspecto | Web | App |",
    "| --- | --- | --- |",
    ...rows.filter((row) => row.label !== "Import").map((row) => `| ${cell(row.label)} | ${cell(row.web)} | ${cell(row.app)} |`),
    "",
    ...((PIECE_REFERENCES[id] ?? []).length
      ? ["## Cómo lo resuelven otros", "", ...(PIECE_REFERENCES[id] ?? []).map((ref) => `- [${ref.system}](${ref.url}): ${ref.how}`), "", `Investigación: \`docs/movil/piezas/${id}.md\``, ""]
      : []),
    "## Para la IA",
    "",
    nativeAiOrPending(id, name) ?? "",
    "",
  ].join("\n");
}

/** «Copiar para IA» en la app: lo construido o, si falta, qué hacer mientras tanto. */
export function nativeAiOrPending(id: string, name: string): string | undefined {
  const built = nativeAiBrief(id, name);
  if (built) return built;
  const info = mobileInfo(id);
  if (!info) return undefined;
  if (info.clase === "web") return `${name} no va a la app de Vaho: es solo de la web. ${info.enLaApp}`;
  return `${name} aún no está en la app de Vaho: llega con la ola ${info.ola}. No la armes a mano; lo decidido para la app: ${info.enLaApp}`;
}
