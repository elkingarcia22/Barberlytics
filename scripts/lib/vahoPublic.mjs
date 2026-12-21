/**
 * Publica la doc de Vaho para máquinas junto a la web: la portada (`/llms.txt`), los cambios, la voz y una ficha
 * por componente en Markdown. Sale de `ai-tools/` sin copiarse a `public/`, así no hay dos versiones.
 *
 * Solo se publica lo que habla del sistema: el mapa del código del producto (`CODEMAP.md`) se queda dentro.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const FICHA = /^\/vaho\/components\/([a-z0-9-]+\.md)$/;
const FIXED = { "/llms.txt": "llms.txt", "/vaho/cambios.md": "CAMBIOS.md", "/vaho/voz.md": "VOZ.md", "/vaho/voice.md": "VOICE.md" };
const FICHAS = "components";

/** El archivo de `ai-tools/` que responde a una dirección, o `null` si no se publica. */
export function publicFile(url) {
  const path = url.split(/[?#]/)[0];
  if (Object.hasOwn(FIXED, path)) return FIXED[path];
  const ficha = path.match(FICHA)?.[1];
  return ficha ? `${FICHAS}/${ficha}` : null;
}

/** Todas las direcciones que se publican. */
export function publicUrls(dir) {
  return [...Object.keys(FIXED), ...readdirSync(join(dir, FICHAS)).sort().map((name) => `/vaho/components/${name}`)];
}

export function vahoPublic(root) {
  const dir = join(root, "ai-tools");
  return {
    name: "vaho-public",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = publicFile(req.url ?? "");
        if (!file || !existsSync(join(dir, file))) return next();
        res.setHeader("Content-Type", `text/${file.endsWith(".md") ? "markdown" : "plain"}; charset=utf-8`);
        res.end(readFileSync(join(dir, file)));
      });
    },
    generateBundle() {
      for (const url of publicUrls(dir)) this.emitFile({ type: "asset", fileName: url.slice(1), source: readFileSync(join(dir, publicFile(url))) });
    },
  };
}
