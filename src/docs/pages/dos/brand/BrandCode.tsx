import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../../components/CodeBlock";
import { GlowCard } from "../DosBits";

const CASES = [
  {
    id: "header",
    label: "Cabecera",
    code: `// Hereda el color del texto y el gradiente del tema.
<div className="text-text-primary">
  <BarberlyticsLogo height={24} />
</div>`,
    render: () => (
      <div className="text-text-primary">
        <BarberlyticsLogo height={24} />
      </div>
    ),
  },
  {
    id: "rail",
    label: "Cromo oscuro",
    code: `// Sobre el cromo oscuro del rail.
<div className="bg-surface-nav text-nav-foreground">
  <BarberlyticsLogo height={20} />
</div>`,
    render: () => (
      <div className="rounded-xl bg-surface-nav p-4 text-nav-foreground">
        <BarberlyticsLogo height={20} />
      </div>
    ),
  },
  {
    id: "mark",
    label: "Solo la flecha",
    code: `// Favicon, avatar, icono de app.
<BarberlyticsLogo variant="mark" height={16} />`,
    render: () => <BarberlyticsLogo variant="mark" height={32} />,
  },
  {
    id: "ai",
    label: "Superficie de IA",
    code: `// Solo en superficies de IA.
<BarberlyticsLogo gradient="ai" />`,
    render: () => (
      <div className="text-text-primary">
        <BarberlyticsLogo gradient="ai" height={28} />
      </div>
    ),
  },
];

/** «En código»: se elige un uso, se ve pintado y se lee su código. */
export function BrandCode() {
  const [caseId, setCaseId] = React.useState(CASES[0].id);
  const active = CASES.find((item) => item.id === caseId) ?? CASES[0];
  return (
    <GlowCard className="overflow-hidden">
        <div className="flex flex-wrap gap-1 border-b border-border/60 p-2" role="group" aria-label="Uso del logo">
          {CASES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCaseId(item.id)}
              aria-pressed={item.id === active.id}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                item.id === active.id ? "bg-primary text-primary-foreground" : "text-text-secondary hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div key={active.id} className="dos-rise flex min-h-[160px] items-center justify-center p-8">
          {active.render()}
        </div>
        <CodeBlock code={`import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";\n\n${active.code}`} className="rounded-none border-0 border-t border-border/60" />
    </GlowCard>
  );
}
