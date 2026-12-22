import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../../components/CodeBlock";
import { GuideTitle } from "./GuidePart";
import { GuideDeck } from "./GuideDeck";
import type { StackLayer } from "./GuideStack";
import { useAutoStep } from "./useAutoStep";
import { CHECK_CODE, DATA_CODE, NAV_CODE, PAGE_CODE, ROUTE_CODE } from "./flowCode";

/**
 * La portada de «Flujo de trabajo»: una pantalla nueva como capas que vienen hacia el frente, de los
 * datos (al fondo) al enlace (delante). Se recorren solas; tocar una la destaca y enseña su código.
 * «Armar» las junta y delante queda la pantalla terminada.
 */

interface FlowStep extends StackLayer {
  text: string;
  code?: { code: string; language?: "ts" | "bash" };
}

const STEPS: readonly FlowStep[] = [
  { id: "datos", icon: "chart", title: "Los datos", where: "types · api · queries · mocks", text: "Zod para el contrato, un hook de TanStack Query y el backend simulado: funciona antes del servicio real.", code: { code: DATA_CODE, language: "ts" } },
  { id: "pantalla", icon: "layers", title: "La pantalla", where: "src/features/<dominio>/", text: "PageHeader con título y acciones; el ancho lo pone el marco, no la pantalla.", code: { code: PAGE_CODE } },
  { id: "ruta", icon: "link", title: "La ruta", where: "lazyPages.ts · router.tsx", text: "En diferido y con guarded(), para que respete los permisos del rol.", code: { code: ROUTE_CODE } },
  { id: "menu", icon: "home", title: "El menú", where: "src/app/navigation.ts", text: "Solo si va en la barra lateral: una clave de traducción y un icono del registro.", code: { code: NAV_CODE, language: "ts" } },
  { id: "validar", icon: "check", title: "Validar", where: "npm run check · verify", text: "Librerías, colores, iconos y archivos protegidos; luego lint, tipos, pruebas y build.", code: { code: CHECK_CODE, language: "bash" } },
  { id: "enlace", icon: "globe", title: "El enlace", where: "main → localhost:5195", text: "A main y arriba. Hasta que no hay enlace, no está listo." },
];

/** La pantalla terminada, en la lámina de delante. */
function Result() {
  return (
    <span className="flex w-full flex-col gap-2">
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-text-primary">Recordatorios</span>
        <Badge variant="positive">main</Badge>
      </span>
      {["SMS · 24 h", "Correo · 2 h"].map((row) => (
        <span key={row} className="flex items-center justify-between rounded-lg bg-surface px-2 py-1 text-[11px] text-text-secondary">
          {row} <span className="size-1.5 rounded-full bg-status-positive" />
        </span>
      ))}
    </span>
  );
}

export function FlowHero({ actions }: { actions: React.ReactNode }) {
  const ids = React.useMemo(() => STEPS.map((step) => step.id), []);
  const { active, pick, resume } = useAutoStep(ids, 2600);
  const [assembled, setAssembled] = React.useState(false);
  const [showCode, setShowCode] = React.useState(false);
  const step = STEPS.find((item) => item.id === active) ?? STEPS[0];

  const choose = (id: string) => {
    pick(id);
    setAssembled(false);
  };

  return (
    <header className="space-y-6">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 space-y-6">
          <GuideTitle eyebrow="Empezar · una pantalla nueva" first="Del archivo" second="al enlace." lead="Seis capas, del fondo hacia el frente. Cada una toca un solo lugar." />
          <ol className="grid gap-1" onPointerLeave={resume}>
            {STEPS.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  onPointerEnter={() => choose(item.id)}
                  onFocus={() => choose(item.id)}
                  onClick={() => choose(item.id)}
                  aria-pressed={item.id === active}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    item.id === active ? "bg-primary/10" : "hover:bg-muted"
                  )}
                >
                  <span className={cn("font-mono text-xs", item.id === active ? "text-primary" : "text-text-muted")}>0{i + 1}</span>
                  <span className={cn("text-sm font-medium", item.id === active ? "text-text-primary" : "text-text-secondary")}>{item.title}</span>
                  <code className="ml-auto hidden truncate font-mono text-[11px] text-text-muted sm:block">{item.where}</code>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        </div>
        <div className="space-y-3">
          <GuideDeck layers={STEPS} active={assembled ? null : active} onActive={choose} assembled={assembled} result={<Result />} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p key={assembled ? "armada" : step.id} className="min-w-0 flex-1 text-sm text-text-secondary">
              {assembled ? "Las seis capas juntas: la pantalla en main, con su enlace." : step.text}
            </p>
            <div className="flex gap-2">
              {step.code && !assembled && (
                <Button size="sm" variant="ghost" onClick={() => setShowCode((value) => !value)} aria-expanded={showCode}>
                  <ThemaIcon name="code" size="sm" /> {showCode ? "Ocultar el código" : "Ver el código"}
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => setAssembled((value) => !value)}>
                <ThemaIcon name="layers" size="sm" /> {assembled ? "Separar" : "Armar"}
              </Button>
            </div>
          </div>
        </div>
      </div>
      {showCode && step.code && !assembled && (
        <div key={step.id} className="dos-rise">
          <CodeBlock code={step.code.code} language={step.code.language} />
        </div>
      )}
    </header>
  );
}
