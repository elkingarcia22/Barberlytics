import { Heading, Text } from "@/components/typography";
import { findFont, resolveHeadingFont, useTheme } from "@/themes";
import { CodeBlock } from "../components/CodeBlock";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { TypeSpecimen } from "./typography/TypeSpecimen";
import { HeadingLadder, SizeRuler, WeightDial } from "./typography/TypeScale";
import { LineLength, TabularFigures, TypeAnatomy } from "./typography/TypeReading";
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

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "escala",
    label: "Escala",
    sections: [
      { id: "especimen", title: "Espécimen", lead: "La pareja de familias del tema. Prueba otra aquí sin tocar el tema y escribe lo que quieras ver.", content: <TypeSpecimen /> },
      { id: "tamanos", title: "Tamaños", lead: "La interfaz vive en 13 y 14 px; los títulos rara vez pasan de 24. Elige un tamaño y mídelo contra la regla.", content: <SizeRuler /> },
      { id: "jerarquia", title: "Jerarquía", lead: "Seis niveles de título. Pasa por uno para aislarlo; cambia entre el componente y la etiqueta sola.", content: <HeadingLadder /> },
      { id: "pesos", title: "Pesos", lead: "Cuatro voces y ninguna más. Arrastra para oírlas.", content: <WeightDial /> },
    ],
  },
  {
    id: "en-accion",
    label: "En acción",
    sections: [
      { id: "anatomia", title: "Una cita, texto a texto", lead: "Cada texto de la tarjeta sale de la escala. Pasa por una pieza para encenderla.", content: <TypeAnatomy /> },
      { id: "tabulares", title: "Cifras que cuadran", lead: "La caja del día de Mateo Ruiz. Apaga las cifras tabulares y mira la columna.", content: <TabularFigures /> },
      { id: "largo", title: "Largo de línea", lead: "Estira el párrafo y mira cuántos caracteres caben por línea.", content: <LineLength /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", content: <DosCompare cases={RULES} /> },
      {
        id: "marco",
        title: "El marco tiene su propia escala",
        lead: "La barra lateral, el pie, los menús flotantes y el selector de tema usan 10, 11 y 13 px. Son cromo: texto que acompaña un control, nunca contenido que alguien lee. En una pantalla, 12 px es el mínimo.",
        content: <CodeBlock code={CHROME_CODE} language="tsx" />,
      },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      {
        id: "componentes",
        title: "Heading y Text",
        lead: "La escala como componentes. En las pantallas no se escriben tamaños a mano.",
        content: (
          <div className="space-y-3">
            <CodeBlock code={COMPONENTS_CODE} language="tsx" />
            <div className="flex flex-wrap gap-4">
              <a className="text-sm font-medium text-primary hover:underline" href="#/components/heading">Ver Heading →</a>
              <a className="text-sm font-medium text-primary hover:underline" href="#/components/text">Ver Text →</a>
            </div>
          </div>
        ),
      },
      {
        id: "base",
        title: "Reglas de base",
        lead: "Lo que globals.css fija para todo el documento: familias, rasgos de Inter, tracking e interlínea.",
        content: <CodeBlock code={BODY_CODE} language="css" />,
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
