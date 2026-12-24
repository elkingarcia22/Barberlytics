import { AIInsightCard, type AIConfidence, type AIInsightType } from "@/components/ai";
import { defineEntry, definePlayground } from "../types";
import { aiInsightCardVisual } from "./visuals/aiSurfaceVisuals";

const TYPES = ["insight", "risk", "recommendation", "opportunity"] as const;
const CONFIDENCES = ["low", "medium", "high"] as const;

export const aiInsightCardEntry = defineEntry({
  id: "ai-insight-card",
  name: "AIInsightCard",
  group: "ai",
  description:
    "Tarjeta para un hallazgo de la IA: tipo (insight, riesgo, recomendación u oportunidad), nivel de confianza. Debajo, evidencia e impacto en dos columnas y una acción opcional al pie. Es la unidad que AIPanel agrupa.",
  importPath: 'import { AIInsightCard } from "@/components/ai"',
  sourcePath: "src/components/ai/AIInsightCard.tsx",
  status: "stable",
  tags: ["ia", "card", "insights"],
  playground: definePlayground({
    controls: {
      type: { type: "select", options: TYPES, default: "insight" },
      confidence: { type: "select", label: "Confianza", options: CONFIDENCES, default: "high" },
      title: { type: "text", default: "18 clientes frecuentes se pasaron de su fecha" },
      withDetails: { type: "boolean", label: "Evidencia e impacto", default: true },
      actionLabel: { type: "text", label: "Acción", default: "Ver detalle" },
    },
    layout: "stretch",
    render: ({ type, confidence, title, withDetails, actionLabel }) => (
      <div className="mx-auto w-full max-w-md">
        <AIInsightCard
          type={type as AIInsightType}
          confidence={confidence as AIConfidence}
          title={title}
          description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita."
          evidence={withDetails ? "Ritmo de las últimas 6 visitas" : undefined}
          impact={withDetails ? "Unos $1.260.000 al mes" : undefined}
          actionLabel={actionLabel || undefined}
        />
      </div>
    ),
    code: ({ type, confidence, title, withDetails, actionLabel }) => {
      const attrs = [
        type !== "insight" ? `type="${type}"` : "",
        confidence ? `confidence="${confidence}"` : "",
        `title="${title}"`,
        'description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita."',
        withDetails ? 'evidence="Ritmo de las últimas 6 visitas"' : "",
        withDetails ? 'impact="Unos $1.260.000 al mes"' : "",
        actionLabel ? `actionLabel="${actionLabel}"\n  onAction={() => {}}` : "",
      ].filter(Boolean);
      return `<AIInsightCard\n  ${attrs.join("\n  ")}\n/>`;
    },
  }),
  examples: [
    {
      id: "types",
      title: "Tipos",
      description: "El icono, la etiqueta y el color del encabezado cambian por tipo.",
      layout: "stretch",
      code: `<AIInsightCard type="insight" title="Los sábados se llenan antes de las 11" confidence="high" />
<AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" confidence="medium" />
<AIInsightCard type="recommendation" title="Abre una silla más el viernes por la tarde" confidence="medium" />
<AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" confidence="low" />`,
      render: () => (
        <div className="grid gap-4 md:grid-cols-2">
          <AIInsightCard type="insight" title="Los sábados se llenan antes de las 11" confidence="high" />
          <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" confidence="medium" />
          <AIInsightCard type="recommendation" title="Abre una silla más el viernes por la tarde" confidence="medium" />
          <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" confidence="low" />
        </div>
      ),
    },
    {
      id: "full",
      title: "Con evidencia, impacto y acción",
      description: "Evidencia e impacto se muestran en dos columnas; `actionLabel` añade el pie con la flecha.",
      layout: "stretch",
      code: `<AIInsightCard
  type="risk"
  confidence="high"
  title="18 clientes frecuentes se pasaron de su fecha"
  description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita."
  evidence="Ritmo de las últimas 6 visitas"
  impact="Unos $1.260.000 al mes"
  actionLabel="Preparar mensajes"
  onAction={() => {}}
/>`,
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <AIInsightCard
            type="risk"
            confidence="high"
            title="18 clientes frecuentes se pasaron de su fecha"
            description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita."
            evidence="Ritmo de las últimas 6 visitas"
            impact="Unos $1.260.000 al mes"
            actionLabel="Preparar mensajes"
            onAction={() => undefined}
          />
        </div>
      ),
    },
  ],
  props: [
    { name: "title", type: "string", description: "Titular del hallazgo. Obligatorio." },
    { name: "description", type: "string", description: "Explicación breve bajo el título." },
    { name: "type", type: '"insight" | "risk" | "recommendation" | "opportunity"', default: '"insight"', description: "Naturaleza del hallazgo; define icono, etiqueta y color." },
    { name: "confidence", type: '"low" | "medium" | "high" | null', default: "null", description: "Nivel de confianza mostrado como badge en la esquina. Sin valor no se muestra: pásalo solo cuando un modelo dé una confianza real, nunca sobre una regla." },
    { name: "evidence", type: "string", description: "Dato que sustenta el hallazgo." },
    { name: "impact", type: "string", description: "Consecuencia esperada." },
    { name: "actionLabel", type: "string", description: "Texto del botón al pie. Sin él no hay pie." },
    { name: "onAction", type: "() => void", description: "Callback de la acción del pie." },
    { name: "className", type: "string", description: "Clases extra para la Card." },
  ],
  guidelines: {
    do: ["Muestra siempre la confianza: quien lee decide cuánto fiarse.", "Rellena evidencia e impacto cuando existan; es lo que hace accionable el hallazgo.", "Usa `risk` solo para lo que requiere atención, no para cualquier dato negativo."],
    dont: ["No mezcles varios hallazgos en una tarjeta; una tarjeta, un insight.", "No uses la tarjeta para contenido que no generó la IA: la identidad de IA marca procedencia."],
  },
  related: ["ai-panel", "card", "badge"],
  visual: aiInsightCardVisual,
});
