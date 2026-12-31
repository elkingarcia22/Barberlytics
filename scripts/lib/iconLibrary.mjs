/**
 * El set completo de Hugeicons como archivo aparte (`/vaho/iconos.json`), para la página de iconos de la doc.
 *
 * No se importa desde el código: un `import("@hugeicons/core-free-icons")` obliga a conservar los miles de
 * iconos del paquete y el empaquetador los junta con los pocos que usa el producto, así que todas las rutas
 * cargaban 1,3 MB (con gzip) de iconos que no pintan.
 */
export const ICON_LIBRARY_PATH = "/vaho/iconos.json";

/** Los iconos únicos, como `[nombre, dibujo]`: el set exporta alias del mismo dibujo; se queda el primero. */
export function uniqueIcons(module) {
  const seen = new Set();
  const icons = [];
  for (const [name, data] of Object.entries(module)) {
    if (!name.endsWith("Icon") || !Array.isArray(data) || seen.has(data)) continue;
    seen.add(data);
    icons.push([name, data]);
  }
  return icons;
}

const iconLibraryJson = async () => JSON.stringify(uniqueIcons(await import("@hugeicons/core-free-icons")));

export function iconLibrary() {
  let json;
  return {
    name: "vaho-icon-library",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split(/[?#]/)[0] !== ICON_LIBRARY_PATH) return next();
        json ??= iconLibraryJson();
        json.then((body) => {
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(body);
        }, next);
      });
    },
    async generateBundle() {
      this.emitFile({ type: "asset", fileName: ICON_LIBRARY_PATH.slice(1), source: await iconLibraryJson() });
    },
  };
}
