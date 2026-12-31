import { Heading, Text } from "@/components/typography";
import { findFont, resolveHeadingFont, useTheme } from "@/themes";
import { CodeCard } from "../components/CodeCard";
import { Guidelines, PlaygroundCard } from "../components/EntryVisuals";
import { PropsTable } from "../components/PropsTable";
import { headingEntry } from "../registry/typography/heading";
import { textEntry } from "../registry/typography/text";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { PairingGallery } from "./typography/PairingGallery";
import { TypeSpecimen } from "./typography/TypeSpecimen";
import { HeadingLadder, SizeRuler, WeightDial } from "./typography/TypeScale";
import { TypeAnatomy } from "./typography/TypeLayers";
import { LineLength, TabularFigures } from "./typography/TypeReading";
import { AI_RULES, BODY_CODE, CHROME_CODE, COMPONENTS_CODE, SIZES } from "./typography/typeData";

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const RULES: DosCase[] = [
  {
    title: "La escala, no tamaños a mano",
    good: {
      node: (
        <div className="space-y-1">
          <Heading level={5}>Daniela Osorio</Heading>
          <Text size="xs" tone="muted">6 citas hoy · 2 libres</Text>
        </div>
      ),
      note: "<Heading> y <Text>: si la escala cambia, cambia en todas partes.",
    },
    bad: {
      node: (
        <div className="space-y-1">
          <p className="text-[19px] font-semibold text-text-primary">Daniela Osorio</p>
          <p className="text-[11.5px] text-text-muted">6 citas hoy · 2 libres</p>
        </div>
      ),
      note: "19 px y 11,5 px no existen: npm run check lo marca en src/features y src/app.",
    },
  },
  {
    title: "Títulos de producto hasta 24 px",
    good: { node: <p className="text-2xl font-bold tracking-tight text-text-primary">Agenda de hoy</p>, note: "24 px basta para el título de una pantalla." },
    bad: { node: <p className="text-5xl font-bold tracking-tight text-text-primary">Agenda de hoy</p>, note: "48 px es de portada o marketing: en una pantalla de trabajo grita." },
  },
  {
    title: "Mayúsculas con aire",
    good: { node: <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">Recordatorios</p>, note: "11 px y tracking de 0.12–0.16em: se lee como rótulo." },
    bad: { node: <p className="text-sm font-semibold uppercase text-primary">Recordatorios</p>, note: "Mayúsculas apretadas y grandes: un bloque difícil de leer." },
  },
  {
    title: "Dos familias como máximo",
    good: { node: <div><p className="font-heading text-xl font-bold text-text-primary">Corte clásico</p><p className="text-sm text-text-secondary">$30.000 · 45 min</p></div>, note: "Una para títulos y otra para el cuerpo, las del tema." },
    bad: {
      node: (
        <div>
          <p className="font-serif text-xl font-bold italic text-text-primary">Corte clásico</p>
          <p className="font-mono text-sm text-text-secondary">$30.000 · 45 min</p>
        </div>
      ),
      note: "Serif, mono y la del tema en una tarjeta: tres voces peleando.",
    },
  },
];

const DOES = [
  "Usa `<Heading>` y `<Text>`: la escala cambia en un solo sitio.",
  "Lo que se lee debajo de un nombre va a 13 px (`size=\"ui\"`): descripciones, notas y datos de una lista.",
  "Deja 12 px (`size=\"xs\"`) para insignias, ejes de gráficas y celdas del calendario.",
  "Pon `tabular` en precios, horas y totales que se comparan en columna.",
  "Deja el color al `tone`: `muted` para metadatos, `secondary` para el detalle.",
];
const DONTS = [
  "No escribas `text-[19px]`: `npm run check` lo marca, también dentro de un componente.",
  "Por debajo de `text-sm` hay cuatro tamaños de marco: `text-micro` (10), `text-caption` (11), `text-label` (12) y `text-ui` (13).",
  "No uses 10 u 11 px fuera del marco: son de la barra lateral, el pie y los menús.",
  "No pases de 24 px en un título de producto: lo grande es de portada.",
  "No mezcles una tercera familia en la misma tarjeta.",
];

const IMPORT_CODE = `import { Heading, Text } from "@/components/typography";`;
const USAGE_CODE = COMPONENTS_CODE.replace(`${IMPORT_CODE}\n\n`, "");

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "escala",
    label: "Escala",
    sections: [
      { id: "especimen", title: "Espécimen", lead: "La pareja en uso. Prueba otra aquí sin cambiar la app y escribe lo que quieras ver.", content: <TypeSpecimen /> },
      { id: "parejas", title: "Cinco para la barbería", lead: "Las que cada barbería puede elegir en Personalización. Todas se leen a 12 px y sus precios cuadran en columna.", content: <PairingGallery /> },
      { id: "tamanos", title: "Tamaños", lead: "La interfaz vive en 13 y 14 px; los títulos rara vez pasan de 24. Elige un tamaño y mídelo contra la regla.", content: <SizeRuler /> },
      { id: "jerarquia", title: "Jerarquía", lead: "Seis niveles de título. Pasa por uno para aislarlo; cambia entre el componente y la etiqueta sola.", content: <HeadingLadder /> },
      { id: "pesos", title: "Pesos", lead: "Cuatro voces y ninguna más. Arrastra para oírlas.", content: <WeightDial /> },
    ],
  },
  {
    id: "en-accion",
    label: "En acción",
    sections: [
      { id: "anatomia", title: "Una cita, texto a texto", lead: "La tarjeta se separa en capas, una por texto de la escala. Pasa por una para levantarla.", content: <TypeAnatomy /> },
      { id: "tabulares", title: "Cifras que cuadran", lead: "La caja del día de Mateo Ruiz. Apaga las cifras tabulares y mira la columna.", content: <TabularFigures /> },
      { id: "largo", title: "Largo de línea", lead: "Estira el párrafo y mira cuántos caracteres caben por línea.", content: <LineLength /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      ...(textEntry.playground ? [{ id: "pruebalo", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <PlaygroundCard playground={textEntry.playground} /> }] : []),
      { id: "importar", title: "Importar", content: <CodeCard code={IMPORT_CODE} file="src/components/typography/index.ts" /> },
      { id: "uso", title: "En una pantalla", lead: "La escala como componentes. En las pantallas no se escriben tamaños a mano.", content: <CodeCard code={USAGE_CODE} /> },
      ...(textEntry.props?.length ? [{ id: "props-text", title: "Props de Text", content: <PropsTable props={textEntry.props} /> }] : []),
      ...(headingEntry.props?.length ? [{ id: "props-heading", title: "Props de Heading", content: <PropsTable props={headingEntry.props} /> }] : []),
      {
        id: "marco",
        title: "El marco tiene su propia escala",
        lead: "La barra lateral, el pie y los menús flotantes usan 10, 11 y 13 px. Es cromo, no contenido.",
        content: <CodeCard code={CHROME_CODE} file="src/components/app-shell" />,
      },
      {
        id: "base",
        title: "Reglas de base",
        lead: "Lo que globals.css fija para todo el documento: familias, tracking e interlínea.",
        content: <CodeCard code={BODY_CODE} language="css" file="src/styles/globals.css" />,
      },
    ],
  },
];

export function TypographyPage() {
  const { font, headingFont } = useTheme();
  const body = findFont(font);
  const heading = resolveHeadingFont(headingFont, font);
  return (
    <DosDocLayout
      title="Tipografía"
      lead="Dos familias del tema y una escala compacta: la interfaz vive en 13 y 14 px."
      chips={
        <>
          <DosChip>Títulos {heading.name}</DosChip>
          <DosChip>Cuerpo {body.name}</DosChip>
          <DosChip>{SIZES.length} tamaños</DosChip>
        </>
      }
      actions={<CopyAction text={AI_RULES} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
