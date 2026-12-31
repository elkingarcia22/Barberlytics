#!/usr/bin/env node
/**
 * El React Compiler se salta en silencio la pieza que no entiende: funciona, pero se repinta de más.
 * Aquí se compila `src` (sin las demos de la doc) y, si salta alguna, falla y dice dónde y por qué.
 */
import { transformSync } from "@babel/core";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const compiler = createRequire(createRequire(import.meta.url).resolve("babel-preset-expo")).resolve("babel-plugin-react-compiler");

/** Pantallas que aún se salta, casi todas por una condición dentro de un `try`. Esta lista solo se acorta. */
const PENDING = new Set([
  "src/agenda/AppointmentDetail.tsx",
  "src/agenda/AppointmentFormSheet.tsx",
  "src/agenda/BlockSheet.tsx",
  "src/agenda/CheckoutSheet.tsx",
  "src/components/SignInScreen.tsx",
  "src/customers/CustomerFormSheet.tsx",
  "src/pay/DisputeSheet.tsx",
  "src/register/CashCount.tsx",
  "src/register/CloseSheet.tsx",
  "src/register/MovementSheet.tsx",
  "src/register/RefundSheet.tsx",
  "src/register/SaleSheet.tsx",
]);

const files = readdirSync(join(APP, "src"), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((file) => !relative(APP, file).startsWith("src/demos/"));

let compiled = 0;
const problems = [];
const skipped = new Set();
for (const file of files) {
  const logEvent = (_, event) => {
    if (event.kind === "CompileSuccess") compiled += 1;
    if (event.kind !== "CompileError" && event.kind !== "PipelineError") return;
    const name = relative(APP, file);
    skipped.add(name);
    if (PENDING.has(name)) return;
    const detail = event.detail ?? {};
    const line = (event.fnLoc ?? detail.loc)?.start?.line ?? "?";
    problems.push(`${name}:${line} ${detail.reason ?? detail.options?.reason ?? event.data ?? ""}`);
  };
  transformSync(readFileSync(file, "utf8"), {
    filename: file,
    configFile: false,
    babelrc: false,
    code: false,
    parserOpts: { plugins: ["typescript", ...(file.endsWith("x") ? ["jsx"] : [])] },
    plugins: [[compiler, { panicThreshold: "none", logger: { logEvent } }]],
  });
}

for (const name of PENDING) {
  if (!skipped.has(name)) problems.push(`${name} ya se optimiza: quítala de PENDING en scripts/check-compiler.mjs`);
}

if (problems.length > 0) {
  console.error(`React Compiler, ${problems.length} por arreglar:\n${[...new Set(problems)].join("\n")}`);
  process.exit(1);
}
console.log(`El React Compiler optimiza ${compiled} piezas y hooks. Pantallas pendientes: ${PENDING.size}.`);
