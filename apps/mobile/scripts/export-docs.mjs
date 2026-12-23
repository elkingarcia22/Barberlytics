// Compila las piezas para la web y las deja en `public/vaho-app`: es lo que enseña la pestaña «Móvil» de
// cada ficha de la doc. Se corre con `npm run docs:export` al cambiar una pieza o su demo, y se sube.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(fileURLToPath(import.meta.url), "../..");
const TARGET = resolve(APP, "../../public/vaho-app");
const BASE = "/vaho-app";

// Va antes que la app: la abre en la pieza que pide la doc. Aparte y no en línea, por la CSP.
const EMBED = `(function () {
  var query = new URLSearchParams(location.search);
  var piece = query.get("pieza");
  var scene = query.get("escena");
  if (!piece || !/^[a-z0-9-]+$/.test(piece)) return;
  window.__VAHO_EMBED__ = window.parent !== window;
  history.replaceState(null, "", "${BASE}/piezas/" + piece + (scene ? "?escena=" + encodeURIComponent(scene) : ""));
  // Con algo abierto, salir de la doc no debe preguntar si quieres irte.
  var listen = window.addEventListener;
  window.addEventListener = function (type) { if (type !== "beforeunload") listen.apply(this, arguments); };
  // La anatomía no se toca y algunas abren solas su hoja: que no sumen un paso al «Atrás» de la doc.
  if (scene && scene.indexOf("anatomia.") === 0) history.pushState = history.replaceState;
})();
`;

// Como en el teléfono: nada enseña su barra de desplazamiento. Y las letras se piden a la vez que el código, no después.
const STYLE = "<style>*{scrollbar-width:none}*::-webkit-scrollbar{display:none}</style>";
const fontLinks = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((name) => /Inter_.*\.ttf$/.test(name))
    .map((name) => `<link rel="preload" as="font" type="font/ttf" crossorigin href="${BASE}/${name.replace("node_modules", "paquetes")}">`)
    .join("");

const out = mkdtempSync(join(tmpdir(), "vaho-docs-"));
try {
  execFileSync("npx", ["--no-install", "expo", "export", "--platform", "web", "--output-dir", out], {
    cwd: APP,
    stdio: "inherit",
    env: { ...process.env, VAHO_DOCS_BASE_URL: BASE },
  });
  const index = join(out, "index.html");
  const html = readFileSync(index, "utf8");
  if (!html.includes("<script src=")) throw new Error("El index.html de Expo cambió: no encuentro dónde poner embed.js.");
  writeFileSync(index, html.replace("</head>", `${STYLE}${fontLinks(out)}</head>`).replace("<script src=", `<script src="${BASE}/embed.js"></script><script src=`));
  writeFileSync(join(out, "embed.js"), EMBED);
  // Las fuentes salen en `assets/node_modules`, que git y Vercel ignoran: se cambia de nombre la carpeta.
  if (existsSync(join(out, "assets/node_modules"))) {
    renameSync(join(out, "assets/node_modules"), join(out, "assets/paquetes"));
    for (const file of readdirSync(out, { recursive: true }).filter((name) => /\.(js|css|html)$/.test(name))) {
      const path = join(out, file);
      const text = readFileSync(path, "utf8");
      if (text.includes("assets/node_modules")) writeFileSync(path, text.replaceAll("assets/node_modules", "assets/paquetes"));
    }
  }
  rmSync(join(out, "metadata.json"), { force: true });
  rmSync(TARGET, { recursive: true, force: true });
  cpSync(out, TARGET, { recursive: true });
  console.log(`Piezas para la doc en ${TARGET}`);
} finally {
  rmSync(out, { recursive: true, force: true });
}
