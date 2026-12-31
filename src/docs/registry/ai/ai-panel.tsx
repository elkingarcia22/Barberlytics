import * as React from "react";
import { RefreshCw } from "@/icons/glyphs/RefreshCw";
import { AIInsightCard, AIPanel } from "@/components/ai";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { aiPanelVisual } from "./visuals/aiSurfaceVisuals";

const REFRESH_MS = 1600;

function RefreshablePanel() {
  const [loading, setLoading] = React.useState(false);
  const [generation, setGeneration] = React.useState(1);
  React.useEffect(() => {
    if (!loading) return;
    const timeout = setTimeout(() => {
      setLoading(false);
      setGeneration((value) => value + 1);
    }, REFRESH_MS);
    return () => clearTimeout(timeout);
  }, [loading]);
  return (
    <AIPanel
      title="Hallazgos del mes"
      description={`Generación ${generation} · con 412 citas de diciembre`}
      loading={loading}
      actions={
        <Button variant="outline" size="sm" onClick={() => setLoading(true)} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : undefined} /> Regenerar
        </Button>
      }
      footer={<p className="text-xs text-text-muted">Clipper puede equivocarse. Revisa antes de actuar.</p>}
    >
      <AIInsightCard type="insight" title="Mateo tiene la clientela más fiel" evidence="8 de cada 10 volvieron en un mes" impact="Retención" />
      <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" confidence="medium" evidence="Ritmo de las últimas 6 visitas" impact="Ingresos" />
    </AIPanel>
  );
}

export const aiPanelEntry = defineEntry({
  id: "ai-panel",
  name: "AIPanel",
  group: "ai",
  description:
    "Contenedor de insights de IA: una Card con la chispa en el título, acciones en la cabecera y pie opcional. Trae resueltos los estados de carga y vacío. Sus hijos suelen ser AIInsightCard apilados en una columna.",
  importPath: 'import { AIPanel } from "@/components/ai"',
  sourcePath: "src/components/ai/AIPanel.tsx",
  status: "stable",
  tags: ["ia", "card", "insights"],
  playground: definePlayground({
    controls: {
      title: { type: "text", default: "Insights de Clipper" },
      description: { type: "text", default: "Con las citas de la última semana" },
      loading: { type: "boolean", label: "Cargando", default: false },
      empty: { type: "boolean", label: "Vacío", default: false },
      withActions: { type: "boolean", label: "Con acciones", default: true },
      withFooter: { type: "boolean", label: "Con pie", default: false },
    },
    layout: "stretch",
    render: ({ title, description, loading, empty, withActions, withFooter }) => (
      <AIPanel
        title={title}
        description={description || undefined}
        loading={loading}
        empty={empty}
        actions={withActions ? <Button variant="outline" size="sm">Regenerar</Button> : undefined}
        footer={withFooter ? <p className="text-xs text-text-muted">Actualizado hace 2 minutos.</p> : undefined}
      >
        <AIInsightCard type="insight" title="La ocupación creció 6 puntos" evidence="82 % frente a 76 %" impact="Ingresos" />
        <AIInsightCard type="recommendation" title="Abre una silla más el viernes por la tarde" confidence="medium" />
      </AIPanel>
    ),
    code: ({ title, description, loading, empty, withActions, withFooter }) => {
      const attrs = [
        title !== "Insights de Clipper" ? `title="${title}"` : "",
        description ? `description="${description}"` : "",
        loading ? "loading" : "",
        empty ? "empty" : "",
        withActions ? 'actions={<Button variant="outline" size="sm">Regenerar</Button>}' : "",
        withFooter ? 'footer={<p className="text-xs text-text-muted">Actualizado hace 2 minutos.</p>}' : "",
      ].filter(Boolean);
      const open = attrs.length ? `<AIPanel\n  ${attrs.join("\n  ")}\n>` : "<AIPanel>";
      return `${open}
  <AIInsightCard type="insight" title="La ocupación creció 6 puntos" evidence="82 % frente a 76 %" impact="Ingresos" />
  <AIInsightCard type="recommendation" title="Abre una silla más el viernes por la tarde" confidence="medium" />
</AIPanel>`;
    },
  }),
  examples: [
    {
      id: "refresh",
      title: "Con acciones y regeneración",
      description: "El botón de la cabecera pone el panel en `loading`; al terminar los hijos vuelven a montarse.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `const [loading, setLoading] = React.useState(false);

<AIPanel
  title="Hallazgos del mes"
  description="Con 412 citas de diciembre"
  loading={loading}
  actions={<Button variant="outline" size="sm" onClick={() => setLoading(true)}><RefreshCw /> Regenerar</Button>}
  footer={<p className="text-xs text-text-muted">Clipper puede equivocarse. Revisa antes de actuar.</p>}
>
  <AIInsightCard type="insight" title="Mateo tiene la clientela más fiel" evidence="8 de cada 10 volvieron en un mes" impact="Retención" />
  <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" confidence="medium" />
</AIPanel>`,
      render: () => <RefreshablePanel />,
    },
    {
      id: "empty",
      title: "Vacío",
      description: "Con `empty` muestra un EmptyState por defecto; `emptyState` lo reemplaza.",
      layout: "stretch",
      code: `<AIPanel empty>
  {/* los hijos no se renderizan */}
</AIPanel>`,
      render: () => (
        <AIPanel empty>
          <span />
        </AIPanel>
      ),
    },
  ],
  props: [
    { name: "title", type: "string", default: '"Insights de Clipper"', description: "Título junto a la chispa." },
    { name: "description", type: "string", description: "Subtítulo bajo el título." },
    { name: "children", type: "React.ReactNode", description: "Contenido, normalmente AIInsightCard. Se apila en una columna con gap." },
    { name: "actions", type: "React.ReactNode", description: "Botones a la derecha de la cabecera." },
    { name: "footer", type: "React.ReactNode", description: "Pie separado por una línea." },
    { name: "loading", type: "boolean", default: "false", description: "Reemplaza el contenido por un spinner con texto." },
    { name: "empty", type: "boolean", default: "false", description: "Reemplaza el contenido por el estado vacío." },
    { name: "emptyState", type: "React.ReactNode", description: "Estado vacío a medida; por defecto usa EmptyState." },
    { name: "className", type: "string", description: "Clases extra para la Card." },
  ],
  choose: {
    when: ["Se agrupan los hallazgos de la IA en un mismo bloque."],
    instead: [
      { need: "Es un solo hallazgo", use: "ai-insight-card" },
      { need: "Se conversa con la IA", use: "chat-panel" },
      { need: "El contenido no es de la IA", use: "card" },
    ],
  },
  guidelines: {
    do: ["Agrupa aquí todo lo que generó la IA en la vista, en vez de dispersar tarjetas.", "Ofrece una acción de regenerar cuando se pueda cambiar la entrada.", "Deja el aviso de verificación en el `footer`."],
    dont: ["No lo uses como contenedor genérico: la identidad de IA marca procedencia del contenido.", "No mezcles `loading` y `empty` a la vez; `loading` gana y el estado vacío no se ve."],
  },
  related: ["ai-insight-card", "card", "empty-state"],
  visual: aiPanelVisual,
});
