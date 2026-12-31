import * as React from "react";
import { useT, type MessageKey } from "@/i18n";
import { ClipperOrb } from "@/components/ai-interaction";
import { cn } from "@/lib/utils";
import { ShellAgentPanelSlot } from "@/components/app-shell";
import { useExclusivePanel } from "@/components/overlays/exclusivePanel";
import { MovingBorderBeam } from "@/components/ui/moving-border-beam";
import { ArrowUp } from "@/icons/glyphs/ArrowUp";
import { Plus } from "@/icons/glyphs/Plus";
import { X } from "@/icons/glyphs/X";
import { AI_GRADIENT } from "@/components/app-shell/appShellData";
import { useShellConfig } from "@/components/app-shell/shellConfig";
import { AGENT_PANEL_OUTER_WIDTH, AGENT_PANEL_WIDTH, OVERLAY_INSET, agentPanelTransition } from "./agentPanelMotion";

/** Width of the open panel — the content column narrows by exactly this much. */
const PANEL_WIDTH = AGENT_PANEL_WIDTH;

export type AiAgentContext = "dashboard" | "builder" | "results" | "demographics" | "custom";

interface AiAgentDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context?: AiAgentContext;
  /**
   * Panel a medida que reemplaza la conversación genérica. Solo se usa cuando
   * context="custom" — el producto (p. ej. un compositor de campañas) entrega
   * aquí su propia UI y el drawer solo se ocupa de abrir y cerrar el hueco.
   */
  customPanel?: React.ReactNode;
}

const CONTEXT_CONFIG = {
  dashboard: {
    title: "ai.context.dashboard.title",
    placeholder: "ai.context.dashboard.placeholder",
    suggestions: ["ai.context.dashboard.s1", "ai.context.dashboard.s2", "ai.context.dashboard.s3", "ai.context.dashboard.s4"],
  },
  builder: {
    title: "ai.context.builder.title",
    placeholder: "ai.context.builder.placeholder",
    suggestions: ["ai.context.builder.s1", "ai.context.builder.s2", "ai.context.builder.s3"],
  },
  results: {
    title: "ai.context.results.title",
    placeholder: "ai.context.results.placeholder",
    suggestions: ["ai.context.results.s1", "ai.context.results.s2", "ai.context.results.s3"],
  },
  demographics: {
    title: "ai.context.demographics.title",
    placeholder: "ai.context.demographics.placeholder",
    suggestions: ["ai.context.demographics.s1", "ai.context.demographics.s2", "ai.context.demographics.s3"],
  },
} as const satisfies Record<string, { title: MessageKey; placeholder: MessageKey; suggestions: readonly MessageKey[] }>;

export function AiAgentDrawer({ open, onOpenChange, context = "dashboard", customPanel }: AiAgentDrawerProps) {
  const t = useT();
  const [prompt, setPrompt] = React.useState("");
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const { user } = useShellConfig();
  const firstName = user.name.trim().split(" ")[0];

  const isCustom = context === "custom";

  const config = isCustom
    ? { title: t("ai.assistant"), placeholder: "", suggestions: [] }
    : {
        title: t(CONTEXT_CONFIG[context].title),
        placeholder: t(CONTEXT_CONFIG[context].placeholder),
        suggestions: CONTEXT_CONFIG[context].suggestions.map((key) => t(key)),
      };

  const { covered } = useExclusivePanel(open, "beside", () => onOpenChange(false));
  const shown = open && !covered;

  return (
    <ShellAgentPanelSlot>
      {/* Outer wrapper is what actually animates and narrows the content
          column next to it — `overflow-hidden` clips the fixed-width panel
          inside it as this shrinks to 0, instead of reflowing its contents. */}
      <div
        className="h-full shrink-0 overflow-hidden"
        data-agent-panel-open={shown || undefined}
        style={{
          width: shown ? AGENT_PANEL_OUTER_WIDTH : 0,
          transition: agentPanelTransition("width"),
        }}
      >
        {/* El panel flota: margen arriba, abajo y a la derecha, no pegado a la ventana. */}
        <div className="h-full" style={{ width: AGENT_PANEL_OUTER_WIDTH, padding: `${OVERLAY_INSET}px ${OVERLAY_INSET}px ${OVERLAY_INSET}px 0` }}>
          {isCustom && customPanel ? (
            <div
              className={cn("h-full", !shown && "invisible")}
              style={{
                width: PANEL_WIDTH,
                // Sin retraso: el contenido aparece mientras el hueco se abre,
                // no después. Esperar a que termine se leía como dos pasos.
                opacity: shown ? 1 : 0,
                transition: agentPanelTransition("opacity"),
              }}
              aria-hidden={!shown}
            >
              {customPanel}
            </div>
          ) : (
            <div
              className={cn(
                // Same rounded-card treatment as the sidebar it sits beside
                // `bg-surface` bajo la malla: `ai-mesh-agent` solo aporta los
                // tintes, así que sin superficie propia el panel quedaba
                // transparente y en oscuro la gradación no se veía.
                "flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-surface ai-mesh-agent shadow-card",
                !shown && "invisible"
              )}
              style={{ width: PANEL_WIDTH }}
              aria-hidden={!shown}
            >
              {/* Header */}
              <div className="shrink-0 flex items-center gap-3 px-5 py-3.5 border-b border-border/20">
                <ClipperOrb size={32} state="idle" className="shrink-0" />
                <div className="flex-1 min-w-0">
                  <h2 className="text-ui font-bold text-text-primary leading-tight">Clipper</h2>
                  <p className="text-caption text-text-muted">{config.title}</p>
                </div>
                <button type="button"
                  onClick={() => onOpenChange(false)}
                  className="tap-target flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-black/5 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  aria-label={t("common.close")}
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              {/* Contenido */}
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-6">
                <h3 className="mb-6 text-center text-2xl font-semibold tracking-tight text-text-primary lg:leading-tight">
                  <span
                    className="bg-clip-text text-transparent"
                    style={{ backgroundImage: AI_GRADIENT }}
                  >
                    {firstName ? t("ai.hello") : t("ai.hello").replace(/,$/, "")}
                  </span>
                  {firstName ? ` ${firstName}!` : "!"}
                </h3>

                <div className="group relative rounded-[22px] bg-surface p-4 z-base shadow-card transition-shadow focus-within:shadow-[0_0_20px_rgba(45,92,247,0.1)]">
                  {/* AI Light Border */}
                  <MovingBorderBeam
                    duration={6000}
                    borderWidth={1.5}
                    rx={22}
                    ry={22}
                    colorFrom="hsl(var(--ai-gradient-start))"
                    colorTo="hsl(var(--ai-gradient-end))"
                  />

                  <textarea
                    ref={inputRef}
                    rows={2}
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder={config.placeholder}
                    className="relative z-raised min-h-12 w-full resize-none bg-transparent text-sm leading-normal text-text-primary outline-none placeholder:text-text-muted"
                  />
                  <div className="relative z-raised mt-2 flex items-center justify-between">
                    <button type="button"
                      className="tap-target flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-surface text-text-secondary transition-colors hover:bg-background"
                      title={t("ai.addContext")}
                      aria-label={t("ai.addContext")}
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button type="button"
                      className="tap-target flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:brightness-110"
                      style={{ background: AI_GRADIENT }}
                      title={t("common.send")}
                      aria-label={t("common.send")}
                    >
                      <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-center text-caption text-text-muted">
                  {t("ai.disclaimer")}
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  {config.suggestions.map((suggestion) => (
                    <button type="button"
                      key={suggestion}
                      onClick={() => {
                        setPrompt(suggestion);
                        inputRef.current?.focus();
                      }}
                      className="rounded-2xl border border-border/70 bg-surface p-3 text-left text-xs font-medium leading-snug text-text-secondary transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-text-primary hover:shadow-card"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ShellAgentPanelSlot>
  );
}
