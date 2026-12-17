import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../components/CodeBlock";
import { VisualStage } from "../../components/EntryVisuals";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { StepPlayer, Terminal, type TerminalLine, type WorkStep } from "./trabajo/WorkBits";
import { CHECK_CODE, CLOSE_CODE, DATA_CODE, NAV_CODE, PAGE_CODE, ROUTE_CODE } from "./trabajo/flowCode";

/**
 * La receta de una pantalla nueva, del archivo al enlace publicado. El ejemplo arma
 * «Recordatorios» (los avisos por SMS y correo antes de la cita). Con la IA basta con pedirle la
 * pantalla: sigue esta misma receta.
 */

/* ── La receta ─────────────────────────────────────────────────────────────────────────── */

function Where({ path }: { path: string }) {
  return (
    <p className="mb-2 flex items-center gap-1.5 font-mono text-xs text-text-muted">
      <ThemaIcon name="file" className="size-3.5" /> {path}
    </p>
  );
}

const STEPS: readonly WorkStep[] = [
  {
    id: "pantalla",
    title: "La pantalla",
    icon: "layers",
    summary: "Cada dominio vive en src/features/<dominio>/ y exporta su página. PageHeader pone el título, la descripción y las acciones; el ancho lo pone el marco (contentWidth), no la pantalla.",
    content: (
      <>
        <Where path="src/features/reminders/RemindersPage.tsx" />
        <CodeBlock code={PAGE_CODE} />
      </>
    ),
  },
  {
    id: "datos",
    title: "Los datos",
    icon: "chart",
    summary: "Tipos con Zod, una función por endpoint sobre el cliente tipado y un hook de TanStack Query. El backend simulado (src/mocks/) responde lo que pide docs/API_CONTRACT.md: la pantalla funciona antes de que exista el servicio real.",
    content: (
      <>
        <Where path="types.ts · api.ts · queries.ts · src/mocks/" />
        <CodeBlock code={DATA_CODE} language="ts" />
      </>
    ),
  },
  {
    id: "ruta",
    title: "La ruta",
    icon: "link",
    summary: "En diferido, para que el primer render solo traiga el marco. Con guarded() la ruta respeta los permisos del rol.",
    content: (
      <>
        <Where path="src/app/lazyPages.ts · src/app/router.tsx" />
        <CodeBlock code={ROUTE_CODE} />
      </>
    ),
  },
  {
    id: "menu",
    title: "El menú",
    icon: "home",
    summary: "Solo si debe aparecer en la barra lateral. El rótulo es una clave de traducción, no texto, y el icono sale del registro.",
    content: (
      <>
        <Where path="src/app/navigation.ts" />
        <CodeBlock code={NAV_CODE} language="ts" />
      </>
    ),
  },
  {
    id: "maquetar",
    title: "Maquetar",
    icon: "palette",
    summary: "Parte de un patrón que ya funciona y usa las piezas del catálogo tal como vienen. Métricas (features/dashboard) es la plantilla de una pantalla de gestión completa.",
    content: (
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { href: "#/guides/estados", title: "Estados", text: "Cargando, vacío y error." },
          { href: "#/guides/formularios", title: "Formularios", text: "Campos, validación y envío." },
          { href: "#/guides/ventanas", title: "Modales y drawers", text: "Cuándo cada uno." },
          { href: "#/guides/botones", title: "Botones", text: "Cuánto pesa cada acción." },
        ].map((item, i) => (
          <a
            key={item.href}
            href={item.href}
            className="dos-rise group/link flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60 motion-reduce:hover:translate-y-0"
            style={{ "--i": i } as React.CSSProperties}
          >
            <span>
              <span className="block text-sm font-semibold text-text-primary">{item.title}</span>
              <span className="block text-xs text-text-muted">{item.text}</span>
            </span>
            <ThemaIcon name="arrowRight" className="size-4 text-primary transition-transform group-hover/link:translate-x-0.5" />
          </a>
        ))}
      </div>
    ),
  },
  {
    id: "validar",
    title: "Validar",
    icon: "check",
    summary: "La validación revisa librerías, colores, iconos y archivos protegidos; la compilación, que todo encaje. Todo en verde antes de entregar.",
    content: <CodeBlock code={CHECK_CODE} language="bash" />,
  },
];

const PIPE: readonly { icon: IconName; label: string; where: string }[] = [
  { icon: "layers", label: "Pantalla", where: "features/" },
  { icon: "link", label: "Ruta", where: "router.tsx" },
  { icon: "home", label: "Menú", where: "navigation.ts" },
  { icon: "check", label: "Validar", where: "check · verify" },
  { icon: "rocket", label: "main", where: "merge + push" },
  { icon: "globe", label: "Enlace", where: "localhost:5195" },
];

function Pipeline() {
  const [run, setRun] = React.useState(0);
  return (
    <VisualStage className="flex-col gap-6">
      <ol key={run} className="grid w-full grid-cols-3 gap-y-6 sm:grid-cols-6">
        {PIPE.map((node, i) => (
          <li key={node.label} className="relative flex flex-col items-center gap-2 text-center">
            {i < PIPE.length - 1 && (
              <span aria-hidden className={cn("dos-timer absolute left-1/2 top-6 h-px w-full bg-primary/60", i % 3 === 2 && "max-sm:hidden")} style={{ animationDuration: "400ms", animationDelay: `${i * 400 + 200}ms`, animationFillMode: "both" }} />
            )}
            <span className="dos-pop relative z-[1] flex size-12 items-center justify-center rounded-2xl border border-border/60 bg-surface text-primary shadow-premium" style={{ animationDelay: `${i * 400}ms` }}>
              <ThemaIcon name={node.icon} className="size-5" />
            </span>
            <span className="text-sm font-semibold text-text-primary">{node.label}</span>
            <span className="font-mono text-[10px] text-text-muted">{node.where}</span>
          </li>
        ))}
      </ol>
      <Button size="sm" variant="outline" onClick={() => setRun(run + 1)}>
        <ThemaIcon name="refresh" /> Recorrer otra vez
      </Button>
    </VisualStage>
  );
}

/* ── Validar ───────────────────────────────────────────────────────────────────────────── */

const COMMANDS: readonly { command: string; what: string; lines: TerminalLine[] }[] = [
  {
    command: "npm run check",
    what: "Las reglas del sistema: librerías, colores, iconos, archivos protegidos (contra main) y si el catálogo o el mapa del código quedaron viejos.",
    lines: [
      { text: "Revisando src/features/reminders…" },
      { text: "▲ L42 [color-a-mano] Usa una clase del tema.", tone: "warn" },
      { text: "Arreglado y otra vez:" },
      { text: "✔ Sin problemas.", tone: "ok" },
    ],
  },
  {
    command: "npm run verify",
    what: "Lint, tipos, pruebas y build, en ese orden. Para los tipos vale este comando, no un tsc suelto.",
    lines: [
      { text: "lint        ✔", tone: "ok" },
      { text: "type-check  ✔", tone: "ok" },
      { text: "test        ✔", tone: "ok" },
      { text: "build       ✔", tone: "ok" },
    ],
  },
  {
    command: "npm run e2e",
    what: "Los recorridos críticos con Playwright, en el 5197 con datos simulados (antes, una vez: npm run e2e:install).",
    lines: [
      { text: "login › entra con la sesión de desarrollo  ✔", tone: "ok" },
      { text: "calendario › crea una cita para Andrés Gómez  ✔", tone: "ok" },
      { text: "caja › cobra un corte clásico de $30.000  ✔", tone: "ok" },
    ],
  },
];

function Commands() {
  const [index, setIndex] = React.useState(0);
  const current = COMMANDS[index];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div role="radiogroup" aria-label="Comandos" className="space-y-2">
        {COMMANDS.map((item, i) => (
          <button
            key={item.command}
            type="button"
            role="radio"
            aria-checked={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "flex w-full flex-col gap-1 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === index ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/70 hover:bg-muted"
            )}
          >
            <code className="font-mono text-sm font-semibold text-text-primary">{item.command}</code>
            <span className="text-xs text-text-secondary">{item.what}</span>
          </button>
        ))}
      </div>
      <div className="space-y-3">
        <Terminal key={current.command} command={current.command} lines={current.lines} />
        <CopyAction text={current.command} label="Copiar el comando" variant="ghost" />
      </div>
    </div>
  );
}

/* ── Entregar ──────────────────────────────────────────────────────────────────────────── */

const CLOSE: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: "check", title: "Todo en verde", text: "npm run check y npm run verify. Si tocaste el registro, npm run catalog; si cambiaste rutas o endpoints, npm run codemap." },
  { icon: "eyeOn", title: "Mírala", text: "En claro y oscuro, y a 375 px." },
  { icon: "code", title: "Commit en tu rama", text: "Conventional commits: feat:, fix:, docs:… La CI corre lint, tipos, pruebas, build y e2e." },
  { icon: "rocket", title: "A main y arriba", text: "Fusiona en main (fast-forward) y git push origin main. Lo que no llega a main no lo ve nadie." },
  { icon: "link", title: "Con enlace", text: "Se revisa en la versión publicada (el 5195 sirve main), no por pantalla compartida." },
];

function CloseTimeline() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
      <ol className="relative space-y-4 before:absolute before:bottom-3 before:left-[19px] before:top-3 before:w-px before:bg-border">
        {CLOSE.map((item, i) => (
          <li key={item.title} className="dos-rise relative flex gap-4" style={{ "--i": i } as React.CSSProperties}>
            <span className="relative z-[1] flex size-10 shrink-0 items-center justify-center rounded-full border border-border/60 bg-surface text-primary shadow-premium">
              <ThemaIcon name={item.icon} className="size-4" />
            </span>
            <span className="pt-1">
              <span className="block text-sm font-semibold text-text-primary">{item.title}</span>
              <span className="block text-sm text-text-secondary">{item.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <CodeBlock code={CLOSE_CODE} language="bash" />
    </div>
  );
}

const CHECKS = ["Modo claro", "Modo oscuro", "Celular, 375 px", "Sin desbordes ni textos cortados"] as const;

function ReviewChecklist() {
  const [narrow, setNarrow] = React.useState(true);
  const [done, setDone] = React.useState<readonly string[]>([]);
  const toggle = (item: string) => setDone(done.includes(item) ? done.filter((d) => d !== item) : [...done, item]);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
      <VisualStage className="min-h-[300px] flex-col gap-4">
        <div className={cn("w-full rounded-2xl border border-border/60 bg-surface p-4 shadow-premium", narrow ? "max-w-[300px]" : "max-w-lg")}>
          <p className="text-sm font-semibold text-text-primary">Recordatorios</p>
          <ul className="mt-3 divide-y divide-border/60">
            {[
              { who: "Andrés Gómez", how: "SMS · 24 h antes", on: true },
              { who: "Carlos Rojas", how: "Correo · 2 h antes", on: true },
              { who: "Julián Mora", how: "SMS · 2 h antes", on: false },
            ].map((row) => (
              <li key={row.who} className={cn("flex gap-2 py-2.5", narrow ? "flex-col" : "items-center justify-between")}>
                <span>
                  <span className="block text-sm text-text-primary">{row.who}</span>
                  <span className="block text-xs text-text-muted">{row.how}</span>
                </span>
                <Badge className={narrow ? "self-start" : undefined} variant={row.on ? "positive" : "neutral"}>{row.on ? "Activo" : "Pausado"}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={narrow ? "secondary" : "ghost"} onClick={() => setNarrow(true)}>
            <ThemaIcon name="phone" /> 375 px
          </Button>
          <Button size="sm" variant={narrow ? "ghost" : "secondary"} onClick={() => setNarrow(false)}>
            <ThemaIcon name="expand" /> Ancho
          </Button>
        </div>
      </VisualStage>
      <div className="space-y-3">
        {CHECKS.map((item) => (
          <label key={item} className="flex cursor-pointer items-center gap-3 text-[15px] text-text-secondary">
            <Checkbox checked={done.includes(item)} onCheckedChange={() => toggle(item)} />
            <span className={cn(done.includes(item) && "text-text-primary")}>{item}</span>
          </label>
        ))}
        <p className={cn("text-sm font-medium transition-opacity", done.length === CHECKS.length ? "text-success-text opacity-100" : "opacity-0")}>Lista para entregar.</p>
        <p className="text-xs text-text-muted">Con piezas y clases del tema casi siempre sale solo. Revísalo igual: con el navegador integrado, resize_window a 375.</p>
      </div>
    </div>
  );
}

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="w-full max-w-sm space-y-2">
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-premium">{children}</div>
      <p className="text-center font-mono text-[11px] text-text-muted">{label}</p>
    </div>
  );
}

const CASES: readonly DosCase[] = [
  {
    title: "Entregar el trabajo",
    bad: {
      node: (
        <Frame label="captura-final-v3.png">
          <div className="flex h-36 items-center justify-center bg-muted">
            <ThemaIcon name="image" className="size-8 text-text-muted" />
          </div>
          <p className="p-3 text-xs text-text-muted">«Así quedó, está en mi copia»</p>
        </Frame>
      ),
      note: "Una captura o una pantalla compartida: nadie puede tocarla, y si no está en main la siguiente sesión no la ve.",
    },
    good: {
      node: (
        <Frame label="fusionado en main y subido">
          <div className="flex items-center gap-3 p-4">
            <ThemaIcon name="globe" className="size-5 text-primary" />
            <span className="min-w-0 flex-1 truncate font-mono text-xs text-text-primary">localhost:5195/recordatorios</span>
            <Badge variant="positive">main</Badge>
          </div>
        </Frame>
      ),
      note: "Un enlace a la versión publicada. El 5195 trae main cada 30 s: lo que subes, se ve.",
    },
  },
  {
    title: "El ancho de la pantalla",
    bad: {
      node: (
        <Frame label={'<div className="max-w-5xl mx-auto">'}>
          <div className="mx-auto w-2/3 space-y-2 p-4">
            <div className="h-3 w-1/2 rounded-full bg-surface-muted" />
            <div className="h-16 rounded-xl bg-muted" />
          </div>
        </Frame>
      ),
      note: "Cada pantalla con su propio max-w: unas más anchas que otras. El check lo marca.",
    },
    good: {
      node: (
        <Frame label="contentWidth del marco: normal · 1140">
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/2 rounded-full bg-surface-muted" />
            <div className="h-16 rounded-xl bg-muted" />
          </div>
        </Frame>
      ),
      note: "El ancho lo pone AdminShell: narrow 720, normal 1140, wide 1600 o full. La pantalla solo llena.",
    },
  },
];

/* ── Página ────────────────────────────────────────────────────────────────────────────── */

export function FlujoDeTrabajoPage() {
  const groups: DosGroup[] = [
    {
      id: "receta",
      label: "La receta",
      sections: [
        { id: "pasos", title: "Seis pasos", lead: "En este orden; cada uno toca un solo lugar. Recórrelos solos o salta al que necesites.", content: <StepPlayer steps={STEPS} label="Pasos de una pantalla nueva" /> },
        { id: "del-archivo-al-enlace", title: "Del archivo al enlace", lead: "Hasta que no hay enlace, no está listo.", content: <Pipeline /> },
      ],
    },
    {
      id: "validar",
      label: "Validar",
      sections: [{ id: "comandos", title: "Tres comandos", lead: "Si falla, se arregla; no se desactiva.", content: <Commands /> }],
    },
    {
      id: "entregar",
      label: "Entregar",
      sections: [
        { id: "cerrar", title: "Cómo se cierra un trabajo", lead: "main es la única fuente de verdad. Lo protegido (tokens, temas, marco, configuración y scripts) lo aprueba ingeniería.", content: <CloseTimeline /> },
        { id: "revisar", title: "Claro, oscuro y angosto", lead: "Cambia el ancho y marca lo que ya revisaste.", content: <ReviewChecklist /> },
      ],
    },
    {
      id: "haz",
      label: "Qué hacer y qué no",
      sections: [{ id: "comparar", title: "Lo que se cuela", lead: "Arrastra la línea o toca «Ver cómo se hace».", content: <DosCompare cases={CASES} /> }],
    },
  ];

  return (
    <DosDocLayout
      title="Flujo de trabajo"
      lead="Cómo se suma una pantalla nueva, del archivo al enlace publicado."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="book" className="size-3.5" />}>Empezar</DosChip>
          <DosChip>6 pasos</DosChip>
        </>
      }
      actions={
        <>
          <CopyAction text={CHECK_CODE} label="Copiar la validación" />
          <Button asChild>
            <a href="#/guides/trabajar-con-ia">
              Trabajar con la IA <ThemaIcon name="arrowRight" />
            </a>
          </Button>
        </>
      }
      groups={groups}
    />
  );
}
