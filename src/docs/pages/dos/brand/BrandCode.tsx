import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../../components/CodeBlock";
import { routeToHash } from "../../../router";
import { GlowCard } from "../DosBits";

const RULES = {
  do: [
    "Colócalo sobre el fondo de la app o de una superficie; el color lo pone el tema.",
    "Deja alrededor, como mínimo, el alto de la «B» (0,5 × la altura del logo).",
    "Usa el logotipo completo a partir de 20 px de alto y la flecha sola a partir de 16 px.",
    "En el cromo oscuro (rail, cabecera) usa el contenedor con text-nav-foreground.",
    "Usa gradient=\"mono\" cuando el gradiente no exista: grabado, una tinta, un icono de sistema.",
  ],
  dont: [
    "No lo estires ni lo gires: cambia solo height.",
    "No le pongas un color a mano ni lo saques del tema.",
    "No uses gradient=\"ai\" fuera de una superficie de IA: es la gradación de la IA, no la de la marca.",
    "No separes «lytics» de «Barber» ni uses la flecha con el texto en otra tipografía.",
    "No lo pongas sobre fotos o gradientes de fondo: pierde el pulso.",
  ],
};

/** Las reglas en una línea cada una, para leerlas de un vistazo. */
export function BrandRules() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {(["do", "dont"] as const).map((kind) => (
        <div key={kind} className="space-y-3">
          <p className="font-semibold text-text-primary">{kind === "do" ? "Sí" : "No"}</p>
          <ul className="space-y-2.5">
            {RULES[kind].map((rule) => (
              <li key={rule} className="flex items-start gap-2 text-sm text-text-secondary">
                <ThemaIcon name={kind === "do" ? "check" : "close"} size="sm" tone={kind === "do" ? "positive" : "negative"} className="mt-0.5 shrink-0" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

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
    <div className="space-y-4">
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">Un solo componente para todo: sin props de color, el contexto decide.</p>
        <Button asChild variant="outline">
          <a href={routeToHash({ kind: "component", id: "barberlytics-logo" })}>
            Ficha de BarberlyticsLogo <ThemaIcon name="arrowRight" />
          </a>
        </Button>
      </div>
    </div>
  );
}
