import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/themes";
import { CodeBlock } from "../components/CodeBlock";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { AliasMeter, ScaleBars } from "./spacing/SpaceScale";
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

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "escala",
    label: "Escala",
    sections: [
      { id: "pasos", title: "Diez pasos", lead: "Una unidad de 4 px multiplicada. Cambia la densidad de la muestra y mira cómo se mueve toda la escala a la vez.", content: <ScaleBars /> },
      { id: "alias", title: "Alias con intención", lead: "Cinco nombres para el aire que más se repite. Elige uno y se pinta en la pantalla: lo coloreado es justo el hueco que pone.", content: <AliasMeter /> },
      { id: "ritmo", title: "Ritmo dentro de un bloque", lead: "Las separaciones que ya traen los componentes por dentro. No se inventan.", content: <RhythmBoard /> },
    ],
  },
  {
    id: "densidad",
    label: "Densidad",
    sections: [
      {
        id: "comparar",
        title: "La misma agenda, tres densidades",
        lead: "Solo cambian los alias; ningún componente se toca. La altura se mide en vivo.",
        content: <DensityCompare />,
      },
      { id: "calculo", title: "Cómo se calcula", lead: "El cambio es global y se recuerda con el tema.", content: <CodeBlock code={DENSITY_CODE} language="ts" /> },
    ],
  },
  {
    id: "anchos",
    label: "Anchos",
    sections: [
      { id: "contenedores", title: "Anchos de contenido", lead: "Tres anchos máximos y el lienzo entero, siempre centrados. Elige uno y míralo sobre una ventana de monitor.", content: <WidthStage /> },
      { id: "marco", title: "Lo pone el marco", lead: "Una sola vez, en la configuración del AdminShell.", content: <CodeBlock code={WIDTHS_CODE} language="tsx" /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", content: <DosCompare cases={RULES} /> }],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [{ id: "uso", title: "Uso", lead: "Los alias para el aire que respira; la escala numérica para medidas fijas.", content: <CodeBlock code={USAGE_CODE} language="tsx" /> }],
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
