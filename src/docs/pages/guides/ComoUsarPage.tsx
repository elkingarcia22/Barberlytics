import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../components/EntryVisuals";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { FileExplorer, type TreeEntry } from "./trabajo/WorkBits";
import { SceneAi, SceneCheck, SceneColors, SceneIcons, ScenePieces, SceneSystem } from "./trabajo/RuleScenes";

/**
 * Las seis reglas que sostienen el sistema y dónde se trabaja. Es la primera página que abre
 * alguien nuevo (persona o IA): si una pantalla cumple esto, se ve y se comporta como el resto
 * del producto.
 */

/* ── Las reglas ────────────────────────────────────────────────────────────────────────── */

const RULES: readonly { id: string; icon: IconName; title: string; text: string; href: string; link: string; scene: () => React.ReactNode }[] = [
  {
    id: "sistema",
    icon: "layers",
    title: "Todo sale del sistema",
    text: "Botones, tablas, formularios, avisos: todo es de @/components. Si algo no existe se pregunta antes de inventarlo; y si hace falta, se crea como componente documentado, no como un div en la pantalla.",
    href: "#/",
    link: "Ver los componentes",
    scene: SceneSystem,
  },
  {
    id: "iconos",
    icon: "scissors",
    title: "Iconos del registro",
    text: "Se piden por concepto con ThemaIcon y se resuelven en Hugeicons. Nada de SVG pegados ni iconos de Figma; los glifos de @/icons/glyphs (los nombres que venían de lucide) solo donde el registro no llega.",
    href: "#/foundations/icons",
    link: "Ver iconos",
    scene: SceneIcons,
  },
  {
    id: "color",
    icon: "palette",
    title: "Colores y letra del tema",
    text: "Solo clases del tema (bg-primary, text-text-secondary, border-border) y la escala de Heading y Text. Nunca un hex, un bg-blue-500 ni un text-[13px].",
    href: "#/foundations/colors",
    link: "Ver color",
    scene: SceneColors,
  },
  {
    id: "piezas",
    icon: "sliders",
    title: "Las piezas se ven como vienen",
    text: "className sirve para acomodar (ancho, márgenes, orden), no para cambiar colores, bordes ni esquinas. Cada componente ya trae su aire y su radio.",
    href: "#/guides/botones",
    link: "Ver botones",
    scene: ScenePieces,
  },
  {
    id: "validacion",
    icon: "check",
    title: "Se cierra con la validación",
    text: "Antes de decir que algo está listo se corre npm run check y npm run verify. Si falla, se arregla; no se desactiva.",
    href: "#/guides/flujo-de-trabajo",
    link: "Ver el flujo",
    scene: SceneCheck,
  },
  {
    id: "ia",
    icon: "sparkles",
    title: "La IA sigue las mismas reglas",
    text: "Claude, Cursor, Codex y Gemini leen AGENTS.md y el catálogo de componentes. Pídele la pantalla por lo que se ve; ella elige las piezas.",
    href: "#/guides/trabajar-con-ia",
    link: "Trabajar con la IA",
    scene: SceneAi,
  },
];

function RulesExplorer() {
  const [selected, setSelected] = React.useState(RULES[0].id);
  const rule = RULES.find((item) => item.id === selected) ?? RULES[0];
  const Scene = rule.scene;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
      <div role="radiogroup" aria-label="Las reglas" className="space-y-1.5">
        {RULES.map((item, i) => {
          const isSelected = item.id === rule.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(item.id)}
              className={cn(
                "dos-rise flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-transparent hover:bg-muted"
              )}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", isSelected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")}>
                <ThemaIcon name={item.icon} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[11px] text-text-muted">Regla {i + 1}</span>
                <span className="block text-sm font-semibold text-text-primary">{item.title}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="space-y-4">
        <VisualStage className="min-h-[320px]">
          <div key={rule.id} className="dos-rise flex w-full justify-center">
            <Scene />
          </div>
        </VisualStage>
        <div key={`${rule.id}-text`} className="dos-rise space-y-2">
          <p className="text-[15px] leading-relaxed text-text-secondary">{rule.text}</p>
          <a href={rule.href} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            {rule.link} <ThemaIcon name="arrowRight" className="size-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

/* ── Dónde se trabaja ──────────────────────────────────────────────────────────────────── */

type Zone = "libre" | "cuidado" | "ingenieria";

const ZONES: readonly { id: Zone; label: string; tone: "ok" | "warn" | "danger"; text: string }[] = [
  { id: "libre", label: "Libre", tone: "ok", text: "Tu pantalla: se crea y se edita sin pedir permiso." },
  { id: "cuidado", label: "Con cuidado", tone: "warn", text: "El menú y las rutas: se tocan solo para sumar una pantalla." },
  { id: "ingenieria", label: "Ingeniería", tone: "danger", text: "La base de todo: la validación avisa si se tocó." },
];

const zoneTag = (zone: Zone) => {
  const item = ZONES.find((z) => z.id === zone)!;
  return { tag: item.label, tagTone: item.tone, zone };
};

const TREE: readonly (TreeEntry & { zone?: Zone })[] = [
  { path: "src/", depth: 0, folder: true, detail: "Todo el código de la app y la doc." },
  { path: "src/features/", depth: 1, folder: true, ...zoneTag("libre"), detail: "Un dominio por carpeta: clientes, calendario, nómina… Aquí vive tu pantalla." },
  { path: "src/features/fidelizacion/FidelizacionPage.tsx", depth: 2, ...zoneTag("libre"), detail: "La página, sus consultas, sus tipos y sus pruebas se crean y se editan sin pedir permiso." },
  { path: "src/app/", depth: 1, folder: true, detail: "El marco de la aplicación: router, providers, layout y páginas de error." },
  { path: "src/app/navigation.ts", depth: 2, ...zoneTag("cuidado"), detail: "El menú lateral. Se toca solo para sumar la entrada de una pantalla nueva." },
  { path: "src/app/router.tsx", depth: 2, ...zoneTag("cuidado"), detail: "Las rutas. Una línea por pantalla, dentro de los hijos de AppLayout." },
  { path: "src/app/lazyPages.ts", depth: 2, ...zoneTag("cuidado"), detail: "Las páginas en diferido, para que el primer render solo traiga el marco." },
  { path: "src/styles/", depth: 1, folder: true, ...zoneTag("ingenieria"), detail: "Tokens (tokens.css), el mapa semántico (globals.css) y la atmósfera de marca. Cambiar uno repinta todo el producto." },
  { path: "src/themes/", depth: 1, folder: true, ...zoneTag("ingenieria"), detail: "Los presets de tema, «Personalizado» y el ThemeProvider." },
  { path: "src/components/app-shell/", depth: 1, folder: true, ...zoneTag("ingenieria"), detail: "El marco: AdminShell, cabecera, menú y el ancho del contenido (contentWidth)." },
  { path: "scripts/", depth: 0, folder: true, ...zoneTag("ingenieria"), detail: "La validación (check-design-system.mjs), el catálogo y el mapa del código." },
];

function ZonesMap() {
  const [zone, setZone] = React.useState<Zone | "todo">("todo");
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {ZONES.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setZone(zone === item.id ? "todo" : item.id)}
            aria-pressed={zone === item.id}
            className={cn(
              "dos-rise flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              zone === item.id ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/70 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
            )}
            style={{ "--i": i } as React.CSSProperties}
          >
            <Badge className="self-start" variant={item.tone === "ok" ? "positive" : item.tone === "warn" ? "warning" : "negative"}>{item.label}</Badge>
            <span className="text-sm text-text-secondary">{item.text}</span>
          </button>
        ))}
      </div>
      <FileExplorer label="Carpetas del repositorio" entries={TREE} highlight={zone === "todo" ? undefined : (entry) => (entry as { zone?: Zone }).zone === zone} />
    </div>
  );
}

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

function MiniCard({ children, tag }: { children: React.ReactNode; tag: string }) {
  return (
    <div className="w-full max-w-xs space-y-3">
      <div className="rounded-2xl border border-border/60 bg-surface p-4 shadow-premium">
        <p className="text-sm font-semibold text-text-primary">Julián Mora</p>
        <p className="text-xs text-text-muted">Barba · 11:15 · con Daniela Osorio</p>
        <div className="mt-3 flex justify-end">{children}</div>
      </div>
      <code className="block rounded-xl bg-surface-subtle px-3 py-2 font-mono text-[11px] text-text-primary">{tag}</code>
    </div>
  );
}

const CASES: readonly DosCase[] = [
  {
    title: "Un botón que cambia de color",
    bad: {
      node: (
        <MiniCard tag={'<button className="bg-blue-500 rounded-none">'}>
          <span className="rounded-none border-2 border-foreground px-3 py-1 text-xs font-bold uppercase text-text-primary">Cobrar</span>
        </MiniCard>
      ),
      note: "Un botón a mano con su color y sus esquinas: en otro tema se ve de otro producto y no tiene foco ni estados.",
    },
    good: {
      node: (
        <MiniCard tag="<Button>Cobrar</Button>">
          <Button size="sm">Cobrar</Button>
        </MiniCard>
      ),
      note: "El Button del sistema: el color sale del tema, y el foco, el hover y el deshabilitado ya vienen.",
    },
  },
  {
    title: "Un icono pegado de Figma",
    bad: {
      node: (
        <MiniCard tag={'<svg viewBox="0 0 24 24"><path d="M6 6…" /></svg>'}>
          <span className="flex size-8 items-center justify-center rounded-md border border-dashed border-border-strong font-mono text-[10px] text-text-muted">svg</span>
        </MiniCard>
      ),
      note: "Un SVG pegado no cambia con el tema, no tiene nombre y cada pantalla acaba con uno distinto.",
    },
    good: {
      node: (
        <MiniCard tag={'<ThemaIcon name="scissors" />'}>
          <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <ThemaIcon name="scissors" className="size-4" />
          </span>
        </MiniCard>
      ),
      note: "Se pide por concepto y el registro lo resuelve. Si mañana cambia el dibujo, cambia en todas.",
    },
  },
];

/* ── Página ────────────────────────────────────────────────────────────────────────────── */

const RULES_TEXT = RULES.map((rule, i) => `${i + 1}. ${rule.title}: ${rule.text}`).join("\n");

export function ComoUsarPage() {
  const groups: DosGroup[] = [
    {
      id: "reglas",
      label: "Las reglas",
      sections: [
        {
          id: "seis-reglas",
          title: "Seis reglas",
          lead: "Si una pantalla las cumple, se ve y se comporta como el resto del producto. Toca una para verla cumplida.",
          content: <RulesExplorer />,
        },
      ],
    },
    {
      id: "donde",
      label: "Dónde se trabaja",
      sections: [
        {
          id: "zonas",
          title: "Tres zonas, tres niveles de cuidado",
          lead: "Toca una zona para ver qué carpetas le tocan; toca un archivo para saber qué hay dentro.",
          content: <ZonesMap />,
        },
      ],
    },
    {
      id: "haz",
      label: "Qué hacer y qué no",
      sections: [
        {
          id: "comparar",
          title: "Lo que se ve a la primera",
          lead: "Arrastra la línea o toca «Ver cómo se hace».",
          content: <DosCompare cases={CASES} />,
        },
      ],
    },
  ];

  return (
    <DosDocLayout
      title="Cómo usar el sistema"
      lead="Seis reglas y dónde está cada cosa. La IA lee las mismas en AGENTS.md."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="book" className="size-3.5" />}>Empezar</DosChip>
          <DosChip>6 reglas</DosChip>
        </>
      }
      actions={
        <>
          <CopyAction text={RULES_TEXT} label="Copiar las reglas" />
          <Button asChild>
            <a href="#/guides/flujo-de-trabajo">
              Flujo de trabajo <ThemaIcon name="arrowRight" />
            </a>
          </Button>
        </>
      }
      groups={groups}
    />
  );
}
