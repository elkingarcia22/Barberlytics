import { textIn } from "./index";
import { appLocaleFor } from "./locale";

const { transformSync } = require("@babel/core");
const spanishText = require("../../scripts/spanish-text.cjs");

// Que ningún texto se quede sin inglés lo mira `npm run check:l10n`: recorre la app entera y fuera de Jest tarda segundos.
function wrap(code: string, filename = "/apps/mobile/src/agenda/Prueba.tsx"): { code: string; texts: string[] } {
  const collect = new Set<string>();
  const result = transformSync(code, { filename, configFile: false, babelrc: false, parserOpts: { plugins: ["typescript", "jsx"] }, plugins: [[spanishText, { collect }]] });
  return { code: result.code, texts: [...collect] };
}

describe("qué se envuelve al compilar", () => {
  it("lo que se lee, y no los valores", () => {
    const { texts } = wrap('const A = () => <Button variant="Grande" icon="calendar" label="Guardar" className="flex gap-2">Cerrar la caja</Button>; const b = kind === "Error" ? 1 : 2;');
    expect(texts).toEqual(["Guardar", "Cerrar la caja"]);
  });

  it("los huecos de una plantilla toman el nombre de lo que ponen", () => {
    const { code, texts } = wrap("const a = `Quedan ${left} de ${money(row.total)}`; const key = `calendar.${name}.title`;");
    expect(texts).toEqual(["Quedan {left} de {total}"]);
    expect(code).toContain("total: money(row.total)");
  });

  it("de la web, solo los archivos que la app comparte con textos a mano", () => {
    const code = 'const a = { title: "No pudimos terminar", name: "Perú" };';
    expect(wrap(code, "/repo/src/lib/api/errors.ts").texts).toEqual(["No pudimos terminar"]);
    expect(wrap(code, "/repo/src/components/forms/phoneCountries.ts").texts).toContain("Perú");
    expect(wrap(code, "/repo/src/features/calendar/types.ts").texts).toEqual([]);
  });

  it("un widget corre fuera de la app: su texto no se toca", () => {
    expect(wrap('function W() { "widget"; return "Listo para cobrar"; }').texts).toEqual([]);
  });
});

test("el texto sale en el idioma de la app", () => {
  expect(textIn("es", "Te quedan {left} intentos.", { left: 2 })).toBe("Te quedan 2 intentos.");
  expect(textIn("en", "Te quedan {left} intentos.", { left: 2 })).toBe("You have 2 tries left.");
  expect(textIn("en", "Algo sin traducir")).toBe("Algo sin traducir");
});

test("inglés solo si el teléfono está en inglés, y nunca en la doc", () => {
  expect(["en", "es", "fr", null].map((code) => appLocaleFor(code, false))).toEqual(["en", "es", "es", "es"]);
  expect(appLocaleFor("en", true)).toBe("es");
});
