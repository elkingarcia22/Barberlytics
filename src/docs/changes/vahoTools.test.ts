import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { describe, expect, test } from "vitest";
import { publicFile, publicUrls } from "../../../scripts/lib/vahoPublic.mjs";
import { changesSince, findPiece, reviewCode, searchPieces, type Catalog } from "../../../scripts/lib/vahoTools.mjs";

const root = process.cwd();
const catalog = JSON.parse(readFileSync(resolve(root, "ai-tools/catalog.json"), "utf8")) as Catalog;
const rules = (code: string) => reviewCode(catalog, code).map((finding) => `${finding.line} ${finding.rule}`);

describe("buscar una pieza", () => {
  test.each([
    ["elegir una hora", "time-picker"],
    ["filtrar clientes con varias condiciones", "condition-builder"],
    ["avisar que no hay resultados", "empty-state"],
    ["confirmar antes de borrar", "confirm-dialog"],
    ["subir una foto", "file-upload"],
    ["una tabla con buscador y acciones", "data-list-block"],
  ])("«%s» propone %s entre las tres primeras", (need, id) => {
    expect(searchPieces(catalog, need, 3).map((piece) => piece.id)).toContain(id);
  });

  test("por su nombre sale primera, escrita de cualquier forma", () => {
    expect(searchPieces(catalog, "TimePicker")[0].id).toBe("time-picker");
    expect(findPiece(catalog, "time-picker")?.name).toBe("TimePicker");
    expect(findPiece(catalog, "NoExiste")).toBeNull();
  });

  test("sin palabras útiles no propone nada", () => {
    expect(searchPieces(catalog, "de la que")).toEqual([]);
  });
});

describe("revisar código", () => {
  test("el código bien hecho no tiene hallazgos", () => {
    expect(rules(`import { Button } from "@/components/ui/button";\nimport { ThemaIcon } from "@/icons";\nexport const A = () => <Button variant="outline" onClick={save}><ThemaIcon name="check" /> Guardar</Button>;`)).toEqual([]);
  });

  test("señala librerías ajenas, color y letra a mano con su línea", () => {
    expect(rules(`import { Trash } from "${"lucide-react"}";\nconst a = <p className="text-[13px]">x</p>;\nconst b = <p className="bg-red-500" />;\nconst c = "#ff0000";`)).toEqual(["1 libreria-ajena", "2 letra-a-mano", "3 paleta-cruda", "4 color-a-mano"]);
  });

  test("señala un icono y un valor que no existen, y dice cuáles valen", () => {
    const findings = reviewCode(catalog, `import { Text } from "@/components/typography";\nimport { ThemaIcon } from "@/icons";\nconst a = <Text tone="azul"><ThemaIcon name="unicornio" /></Text>;`);
    expect(findings.map((finding) => finding.rule).sort()).toEqual(["icono-inexistente", "valor-inexistente"]);
    expect(findings.find((finding) => finding.rule === "valor-inexistente")?.message).toContain("secondary");
  });

  test("distingue los dos StatusBadge por su ruta", () => {
    expect(rules(`import { StatusBadge } from "@/components/status-badge";\nconst a = <StatusBadge state="success" />;`)).toEqual([]);
    expect(rules(`import { StatusBadge } from "@/components/data-display/StatusBadge";\nconst a = <StatusBadge state="success" />;`)).toEqual(["2 prop-sin-contar"]);
  });

  test("un fragmento con dos piezas sueltas se lee igual", () => {
    expect(rules(`<Badge variant="info">A</Badge>\n<Badge variant="rosa">B</Badge>`)).toEqual(["2 valor-inexistente"]);
  });
});

test("los cambios se acotan por fecha y por pieza", () => {
  const days = changesSince(catalog, { since: "2026-12-18", pieceId: "time-picker" });
  expect(days.map((day) => day.iso)).toEqual(["2026-12-18"]);
  expect(days[0].changes.every((change) => change.pieces.every((piece) => piece.id === "time-picker"))).toBe(true);
});

describe("lo que se publica", () => {
  test("una dirección por ficha, la portada, los cambios y la voz en los dos idiomas", () => {
    // Las fijas: llms.txt, cambios.md, voz.md y voice.md.
    expect(publicUrls(resolve(root, "ai-tools"))).toHaveLength(readdirSync(resolve(root, "ai-tools/components")).length + 4);
    expect(publicFile("/vaho/voice.md")).toBe("VOICE.md");
    expect(publicFile("/vaho/components/button.md?v=1")).toBe("components/button.md");
  });

  test.each(["/vaho/CODEMAP.md", "/vaho/components/../CODEMAP.md", "/vaho/catalog.json", "/toString"])("%s no se publica", (url) => {
    expect(publicFile(url)).toBeNull();
  });

  test("cada enlace de llms.txt a una ficha responde", () => {
    const links = [...readFileSync(resolve(root, "ai-tools/llms.txt"), "utf8").matchAll(/\]\((\/vaho\/[^)]+)\)/g)].map((match) => match[1]);
    const served = new Set(publicUrls(resolve(root, "ai-tools")));
    expect(links.filter((link) => !served.has(link))).toEqual([]);
  });
});

test("el servidor MCP arranca y contesta sus cinco herramientas", async () => {
  const client = new Client({ name: "prueba", version: "1.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [resolve(root, "scripts/mcp-server.mjs")] }));
  const ask = async (name: string, args: Record<string, unknown>) => {
    const result = await client.callTool({ name, arguments: args });
    return { text: (result.content as { text: string }[])[0].text, isError: Boolean(result.isError) };
  };
  try {
    expect((await client.listTools()).tools.map((tool) => tool.name).sort()).toEqual(["buscar_piezas", "revisar_codigo", "revisar_texto", "ver_cambios", "ver_ficha"]);
    expect((await ask("buscar_piezas", { necesidad: "elegir una hora" })).text).toContain("TimePicker");
    expect((await ask("ver_ficha", { pieza: "TimePicker" })).text).toContain("# TimePicker");
    expect(await ask("ver_ficha", { pieza: "Botonera" })).toMatchObject({ isError: true });
    expect((await ask("revisar_codigo", { codigo: 'const a = "#fff000";' })).text).toContain("color-a-mano");
    expect((await ask("ver_cambios", { desde: "2026-12-18" })).text).toContain("## 2026-12-18");
    expect((await ask("ver_cambios", { desde: "ayer" })).isError).toBe(true);
    expect((await ask("revisar_texto", { texto: "Eliminar cita", momento: "boton" })).text).toContain("«Borrar»");
    expect((await ask("revisar_texto", {})).text).toContain("<instructions>");
    // Con la clave, el momento sale de ella: `*.action.*` es un botón y «Aceptar» no dice qué hace.
    expect((await ask("revisar_texto", { texto: "Aceptar", clave: "calendar.action.ok" })).text).toContain("[boton-generico]");
    // Y respeta las excepciones con nombre: en Privacidad «solicitud» es el término de la ley.
    expect((await ask("revisar_texto", { texto: "Solicitud anotada", clave: "customers.privacy.logged" })).text).toContain("Sin hallazgos");
    // En inglés, con su propia voz: «Kindly» es el registro rígido, que hace las veces del «usted».
    expect((await ask("revisar_texto", { texto: "Kindly enter your phone", idioma: "en" })).text).toContain("[usted]");
    expect((await ask("revisar_texto", { idioma: "en" })).text).toContain("You write the copy for Barberlytics");
  } finally {
    await client.close();
  }
}, 30_000);
