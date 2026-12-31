import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import type { DeckLayer } from "./GuideDeck";
import { GuideStack } from "./GuideStack";
import { useAutoStep } from "./useAutoStep";

/**
 * Lo que lee la IA antes de tocar nada, como una pila: abajo lo que vale siempre (las reglas),
 * arriba lo que cambia en cada pedido. La lista va en el mismo orden. Se recorren solas; pasar por una la levanta.
 */

interface ContextLayer extends DeckLayer {
  text: string;
  tag: string;
}

const LAYERS: readonly ContextLayer[] = [
  { id: "agents", icon: "book", title: "Las reglas", where: "AGENTS.md", tag: "Siempre", text: "Qué librería, qué iconos, qué colores, qué no se toca y cómo se entrega. La leen las cuatro IA." },
  { id: "claude", icon: "compass", title: "El mapa", where: "CLAUDE.md · CODEMAP.md", tag: "Siempre", text: "Dónde está cada cosa, las trampas conocidas y qué exporta cada archivo." },
  { id: "catalog", icon: "search", title: "El catálogo", where: "ai-tools/CATALOG.md", tag: "Entero", text: "Una línea por componente: para qué sirve y de dónde se importa. Lo único que lee entero." },
  { id: "fichas", icon: "file", title: "Las fichas", where: "ai-tools/components/<id>.md", tag: "Solo las que usa", text: "Props, guías y ejemplos de las piezas que va a usar; nada más." },
  { id: "skills", icon: "task", title: "Los procedimientos", where: ".claude/skills/", tag: "Según el pedido", text: "Elegir componentes, nueva pantalla, revisar contra el sistema, documentar. Se activan solos." },
  { id: "pedido", icon: "chat", title: "Tu pedido", where: "«lo que se ve»", tag: "Cada vez", text: "La tarea en español. Encima de todo lo anterior: por eso no hace falta repetir las reglas." },
];

export function AiContext() {
  const { active, pick, resume } = useAutoStep(
    LAYERS.map((layer) => layer.id),
    2400
  );
  const layer = LAYERS.find((item) => item.id === active) ?? LAYERS[0];
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <GuideStack layers={LAYERS} active={active} onActive={pick} />
      <div className="space-y-4">
        <ol className="grid gap-1" onPointerLeave={resume}>
          {[...LAYERS].reverse().map((item) => {
            const on = item.id === active;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onPointerEnter={() => pick(item.id)}
                  onFocus={() => pick(item.id)}
                  aria-pressed={on}
                  className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "bg-primary/10" : "hover:bg-muted")}
                >
                  <ThemaIcon name={item.icon} size="sm" tone={on ? "primary" : "muted"} />
                  <span className={cn("text-sm font-medium", on ? "text-text-primary" : "text-text-secondary")}>{item.title}</span>
                  <span className={cn("ml-auto rounded-full px-2 py-0.5 text-[11px]", on ? "bg-primary text-primary-foreground" : "bg-muted text-text-muted")}>{item.tag}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="min-h-[2.75rem] px-1 text-sm text-text-secondary">
          <code className="font-mono text-xs text-primary">{layer.where}</code> · {layer.text}
        </p>
      </div>
    </div>
  );
}
