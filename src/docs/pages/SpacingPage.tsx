import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/themes";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { SpaceLayers } from "./spacing/SpaceLayers";
import { SpaceStrips } from "./spacing/SpaceStrips";
import { SpaceTokens } from "./spacing/SpaceTokens";
import { DensityCompare } from "./spacing/SpaceDensity";
import { RhythmBoard, WidthStage } from "./spacing/SpaceWidths";
import { AI_RULES, ALIASES, DENSITIES, DENSITY_CODE, STEPS, USAGE_CODE, WIDTHS_CODE } from "./spacing/spaceData";

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

function Row({ gap, who, what }: { gap: string; who: string; what: string }) {
  return (
    <div className={`flex items-center ${gap}`}>
      <span className="size-8 shrink-0 rounded-full bg-primary/20" />
      <span>
        <span className="block text-sm font-medium text-text-primary">{who}</span>
        <span className="block text-xs text-text-muted">{what}</span>
      </span>
    </div>
  );
}

const RULES: DosCase[] = [
  {
    title: "Nombra la intención, no el número",
    good: {
      node: (
        <div className="w-64 space-y-stack rounded-2xl border border-border/60 bg-card p-card">
          <Row gap="gap-3" who="Andrés Gómez" what="Corte clásico · 10:30" />
          <Row gap="gap-3" who="Carlos Rojas" what="Barba · 11:15" />
        </div>
      ),
      note: "p-card y space-y-stack: siguen a la densidad que elija cada barbería.",
    },
    bad: {
      node: (
        <div className="w-64 rounded-2xl border border-border/60 bg-card p-[22px]">
          <Row gap="gap-[9px]" who="Andrés Gómez" what="Corte clásico · 10:30" />
          <div className="mt-[14px]">
            <Row gap="gap-[13px]" who="Carlos Rojas" what="Barba · 11:15" />
          </div>
        </div>
      ),
      note: "22, 14, 9 y 13 px a mano: cada fila respira distinto y la densidad no llega.",
    },
  },
  {
    title: "Las secciones se separan más que las filas",
    good: {
      node: (
        <div className="w-64">
          <p className="text-sm font-semibold text-text-primary">Hoy</p>
          <p className="mt-1 text-xs text-text-muted">3 citas · $90.000</p>
          <p className="mt-section text-sm font-semibold text-text-primary">Mañana</p>
          <p className="mt-1 text-xs text-text-muted">5 citas · $150.000</p>
        </div>
      ),
      note: "4 px dentro del bloque, section entre bloques: se ven dos grupos.",
    },
    bad: {
      node: (
        <div className="w-64 space-y-4">
          <p className="text-sm font-semibold text-text-primary">Hoy</p>
          <p className="text-xs text-text-muted">3 citas · $90.000</p>
          <p className="text-sm font-semibold text-text-primary">Mañana</p>
          <p className="text-xs text-text-muted">5 citas · $150.000</p>
        </div>
      ),
      note: "El mismo aire en todo: no se sabe qué va con qué.",
    },
  },
  {
    title: "Acciones vecinas, a 8 px",
    good: {
      node: (
        <div className="flex items-center gap-inline">
          <Button size="sm" tabIndex={-1}>Cobrar</Button>
          <Button size="sm" variant="outline" tabIndex={-1}>Reagendar</Button>
          <Badge variant="positive">SMS enviado</Badge>
        </div>
      ),
      note: "gap-inline: se leen como una sola barra.",
    },
    bad: {
      node: (
        <div className="flex items-center gap-10">
          <Button size="sm" tabIndex={-1}>Cobrar</Button>
          <Button size="sm" variant="outline" tabIndex={-1}>Reagendar</Button>
          <Badge variant="positive">SMS enviado</Badge>
        </div>
      ),
      note: "40 px entre botones: parecen de sitios distintos.",
    },
  },
];

const DOES = [
  "Usa los alias (`gap-inline`, `space-y-stack`, `p-card`, `px-page`, `mt-section`) para el aire que respira.",
  "Separa más las secciones que las filas, y más las filas que un título de su bajada.",
  "Deja la escala numérica (`p-4`, `w-64`) para medidas fijas: anchos de barra, alturas de control.",
  "Deja que el marco ponga el ancho de la página con `contentWidth`.",
];
const DONTS = [
  "No escribas `p-[22px]` ni `gap-[9px]`: la densidad del tema no llega.",
  "No uses el mismo aire en todo: sin diferencia no se ve qué va con qué.",
  "No pongas un `max-w-` propio en una pantalla: falla el check.",
  "No compenses con margen negativo un padding que sobra: quita el padding.",
];

const SCALE_CODE = `// src/themes/buildTokens.ts — unidad × paso, redondeado a medio px
export const DENSITY_FACTORS = { compact: 0.875, normal: 1, comfortable: 1.125 };

buildSpacingTokens("compact");
// { "--space-unit": "3.5px", "--space-4": "14px", "--space-card": "21px", … }

// En la app la cambia el selector de tema:
const { density, setDensity } = useTheme();
setDensity("comfortable");`;

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "escala",
    label: "Escala",
    sections: [
      { id: "pasos", title: "Diez pasos", lead: "Una unidad de 4 px multiplicada. Abre un paso y mide su hueco; cambia la densidad y se mueve toda la escala.", content: <SpaceStrips /> },
      { id: "alias", title: "Cinco alias, por capas", lead: "Una agenda separada en láminas: cada una pinta solo el aire de su alias. Pasa por uno para levantarlo.", content: <SpaceLayers /> },
      { id: "ritmo", title: "Ritmo dentro de un bloque", lead: "Las tres separaciones que más se repiten, con la cota pintada.", content: <RhythmBoard /> },
    ],
  },
  {
    id: "densidad",
    label: "Densidad",
    sections: [
      { id: "comparar", title: "La misma agenda, tres densidades", lead: "Solo cambian los alias; la altura se mide en vivo. Toca una y la app entera cambia.", content: <DensityCompare /> },
    ],
  },
  {
    id: "anchos",
    label: "Anchos",
    sections: [
      { id: "contenedores", title: "Anchos de contenido", lead: "Tres anchos y el lienzo entero, siempre centrados. Elige uno y míralo en un monitor.", content: <WidthStage /> },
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
      { id: "uso", title: "En una pantalla", lead: "Los alias para el aire que respira; la escala numérica para medidas fijas.", content: <CodeCard code={USAGE_CODE} /> },
      { id: "densidad-codigo", title: "La densidad", lead: "Cómo se calcula cada escala y cómo se cambia desde código.", content: <CodeCard code={SCALE_CODE} file="src/themes/buildTokens.ts" /> },
      { id: "calculo", title: "Unidad y factor", lead: "Lo que escribe el tema en <html>.", content: <CodeCard code={DENSITY_CODE} /> },
      { id: "marco", title: "El ancho lo pone el marco", lead: "Una sola vez, en la configuración del AdminShell.", content: <CodeCard code={WIDTHS_CODE} file="src/components/app-shell/AdminShell.tsx" /> },
      { id: "tokens", title: "Tokens", lead: "Los valores de ahora: la escala y los alias de tu densidad, y los anchos.", content: <SpaceTokens /> },
    ],
  },
];

export function SpacingPage() {
  const { density } = useTheme();
  const current = DENSITIES.find((item) => item.value === density);
  return (
    <DosDocLayout
      title="Espaciado"
      lead="Diez pasos sobre 4 px y cinco alias que siguen a la densidad del tema."
      chips={
        <>
          <DosChip>Densidad {current?.label.toLowerCase()}</DosChip>
          <DosChip>{STEPS.length} pasos</DosChip>
          <DosChip>{ALIASES.length} alias</DosChip>
        </>
      }
      actions={<CopyAction text={AI_RULES} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
