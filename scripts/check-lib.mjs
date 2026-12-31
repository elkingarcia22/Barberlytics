/**
 * Prueba la librería como la usaría otro proyecto (`npm run check:lib`, tras `npm run build:lib`): empaqueta
 * con `npm pack`, instala el resultado en una carpeta temporal fuera del repo, compila un archivo que usa las
 * piezas de cada familia con los dos modos de resolución de TypeScript y lo empaqueta con Vite.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NAME = "thema-design-system";
const CONSUMER = `import type { ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { Button, Card, ChatPanel, ConditionBuilder, DataListBlock, DayStrip, FeedbackDialog, Heading, Kbd, PanelBox, TemplateTile, Text, ThemaIcon, ThemeProvider } from "${NAME}";
import "${NAME}/styles.css";

type Size = ComponentProps<typeof Button>["size"];
const size: Size = "sm";
// @ts-expect-error: si esto compila, los tipos llegaron como \`any\`.
const wrong: Size = "no-existe";
export const used = [ChatPanel, ConditionBuilder, DataListBlock, DayStrip, FeedbackDialog, PanelBox, TemplateTile, wrong];

createRoot(document.body).render(
  <ThemeProvider>
    <Card>
      <Heading level={2}>Agenda</Heading>
      <Text>Hoy</Text>
      <Kbd>K</Kbd>
      <Button size={size}><ThemaIcon name="search" />Buscar</Button>
    </Card>
  </ThemeProvider>
);
`;

if (!existsSync(join(ROOT, "dist-lib/index.d.ts"))) {
  console.error("Falta dist-lib/: corre antes `npm run build:lib`.");
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "vaho-lib-"));
try {
  const modules = join(dir, "node_modules");
  const target = join(modules, NAME);
  mkdirSync(target, { recursive: true });
  const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", dir], { cwd: ROOT, encoding: "utf8" }));
  execFileSync("tar", ["-xzf", join(dir, filename), "-C", target, "--strip-components=1"]);
  // Las dependencias ya están aquí: se enlazan en vez de descargarlas otra vez.
  for (const entry of readdirSync(join(ROOT, "node_modules"))) {
    if (!entry.startsWith(".") && entry !== NAME) symlinkSync(join(ROOT, "node_modules", entry), join(modules, entry), "junction");
  }
  writeFileSync(join(dir, "package.json"), JSON.stringify({ type: "module" }));
  writeFileSync(join(dir, "main.tsx"), CONSUMER);
  writeFileSync(join(dir, "index.html"), '<script type="module" src="/main.tsx"></script>');
  for (const [module, moduleResolution] of [["esnext", "bundler"], ["nodenext", "nodenext"]]) {
    const config = `tsconfig.${moduleResolution}.json`;
    writeFileSync(
      join(dir, config),
      JSON.stringify({ compilerOptions: { module, moduleResolution, target: "es2023", lib: ["ES2023", "DOM"], jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: false, types: ["vite/client"] }, files: ["main.tsx"] })
    );
    execFileSync(process.execPath, [join(ROOT, "node_modules/typescript/bin/tsc"), "-p", config], { cwd: dir, stdio: "inherit" });
    console.log(`Tipos con ${moduleResolution}: bien`);
  }
  await build({ root: dir, configFile: false, logLevel: "error", css: { postcss: {} }, build: { chunkSizeWarningLimit: Infinity } });
  console.log("Empaquetado con Vite: bien");
} catch (error) {
  if (!error.stdio && error.status === undefined) console.error(error);
  process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
