import { randomBytes } from "node:crypto";
import { expect, test } from "vitest";
// @ts-expect-error: script de Node sin tipos.
import { reviewSize, staticClosure } from "../../scripts/check-size.mjs";

/** Texto que gzip no puede encoger, para saber cuánto pesa. */
const noise = (kb: number) => randomBytes(kb * 1024).toString("base64");
const HTML = '<script type="module" src="/assets/index-a.js"></script>';
const LIMITS = { app: 60, chunk: 40, docs: 100 };

test("suma lo que se baja al abrir y deja fuera lo que se pide después", () => {
  const sources = { "index-a.js": 'import("./App-b.js")', "App-b.js": 'import{x}from"./comun-c.js";import("./tarde-d.js")', "comun-c.js": "", "tarde-d.js": "" };
  expect(staticClosure(["index-a.js", "App-b.js"], sources).sort()).toEqual(["App-b.js", "comun-c.js", "index-a.js"]);
});

test("falla si crece un trozo o si crece la suma, y la doc tiene su propio límite", () => {
  const base = { "index-a.js": "", "App-b.js": 'import"./comun-c.js"', "comun-c.js": "", "DocsApp-e.js": noise(80) };
  expect(reviewSize(HTML, base, LIMITS).failures).toEqual([]);
  expect(reviewSize(HTML, { ...base, "tarde-d.js": noise(60) }, LIMITS).failures).toEqual([expect.stringContaining("tarde-d.js")]);
  expect(reviewSize(HTML, { ...base, "index-a.js": noise(35), "comun-c.js": noise(35) }, LIMITS).failures).toEqual([expect.stringContaining("Abrir la app")]);
});

test("si no encuentra la app, avisa en vez de dar cero por bueno", () => {
  expect(reviewSize(HTML, { "index-a.js": "" }, LIMITS).failures).toHaveLength(1);
});
