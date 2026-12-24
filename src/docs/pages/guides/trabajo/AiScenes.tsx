import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";

/**
 * Las escenas de «Trabajar con la IA»: los procedimientos que se activan solos, el mapa de sus
 * fuentes y los avisos automáticos en el orden en que pasan.
 */

/* ── Procedimientos ────────────────────────────────────────────────────────────────────── */

const SKILLS: readonly { id: string; icon: IconName; name: string; trigger: string; when: string; steps: string[] }[] = [
  {
    id: "elegir-componentes",
    icon: "search",
    name: "Elegir componentes",
    trigger: "Una lista de los barberos con su comisión",
    when: "Al maquetar cualquier pantalla. Es obligatoria.",
    steps: ["Busca en el catálogo qué pieza resuelve cada cosa", "Abre su ficha antes de escribir nada", "Si no existe, pregunta en vez de inventarla"],
  },
  {
    id: "nueva-pantalla",
    icon: "layers",
    name: "Nueva pantalla",
    trigger: "Una pantalla de recordatorios por SMS y correo",
    when: "Cuando pides «una pantalla de…», «un módulo de…».",
    steps: ["Dominio en src/features", "Datos con Zod, TanStack Query y el mock de MSW", "Ruta y menú", "Validación"],
  },
  {
    id: "revisar-contra-el-sistema",
    icon: "eyeOn",
    name: "Revisar contra el sistema",
    trigger: "Revisa la pantalla de caja",
    when: "Antes de entregar, o cuando pides «revisa esto».",
    steps: ["Busca lo dibujado a mano que podía salir del sistema", "Marca lo que rompe las reglas", "Propone la pieza que va"],
  },
  {
    id: "documentar-componente",
    icon: "book",
    name: "Documentar un componente",
    trigger: "Añade al sistema la tarjeta de turno del barbero",
    when: "Al crear una pieza nueva reutilizable.",
    steps: ["El componente en src/components/<familia>", "Su entrada en el registro: playground, ejemplos, props y guías", "Su prueba", "npm run catalog"],
  },
];

export function SkillsPicker() {
  const [selected, setSelected] = React.useState(SKILLS[0].id);
  const skill = SKILLS.find((item) => item.id === selected) ?? SKILLS[0];
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Procedimientos" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {SKILLS.map((item, i) => {
          const isSelected = item.id === skill.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(item.id)}
              className={cn(
                "dos-rise flex flex-col gap-3 rounded-3xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/60 hover:-translate-y-1 hover:border-border-strong motion-reduce:hover:translate-y-0"
              )}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className={cn("flex size-10 items-center justify-center rounded-2xl", isSelected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary")}>
                <ThemaIcon name={item.icon} className="text-current size-5" />
              </span>
              <span className="text-sm font-semibold text-text-primary">{item.name}</span>
            </button>
          );
        })}
      </div>
      <div key={skill.id} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <VisualStage className="min-h-[200px] flex-col items-start justify-center gap-3">
          <span className="dos-rise text-xs text-text-muted">Pides:</span>
          <p className="dos-rise rounded-2xl border border-border/60 bg-surface px-4 py-3 text-sm text-text-primary shadow-premium" style={{ "--i": 1 } as React.CSSProperties}>
            «{skill.trigger}»
          </p>
          <span className="dos-rise flex items-center gap-1.5 text-xs text-primary" style={{ "--i": 2 } as React.CSSProperties}>
            <ThemaIcon name="bolt" className="size-3.5" /> Se activa .claude/skills/{skill.id}
          </span>
        </VisualStage>
        <div className="space-y-3">
          <p className="text-sm text-text-secondary">{skill.when}</p>
          <ol className="space-y-2">
            {skill.steps.map((step, i) => (
              <li key={step} className="dos-rise flex items-start gap-3" style={{ "--i": i + 1 } as React.CSSProperties}>
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-primary/50 font-mono text-[11px] font-bold text-primary">{i + 1}</span>
                <span className="text-[15px] text-text-secondary">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ── Fuentes ───────────────────────────────────────────────────────────────────────────── */

const SOURCES: readonly { id: string; icon: IconName; name: string; path: string; text: string }[] = [
  { id: "reglas", icon: "book", name: "Las reglas", path: "AGENTS.md", text: "Qué librería, qué iconos, qué colores, qué no se toca y cómo se entrega. La leen todas las IA." },
  { id: "mapa", icon: "compass", name: "El mapa del repo", path: "CLAUDE.md", text: "Dónde está cada cosa, las trampas conocidas y cómo cerrar un trabajo." },
  { id: "catalogo", icon: "layers", name: "El catálogo", path: "ai-tools/CATALOG.md", text: "El índice de componentes: lo lee entero y abre solo las fichas (ai-tools/components/<id>.md) de las piezas que va a usar. Se genera del registro con npm run catalog y npm run check falla si queda viejo." },
  { id: "codemap", icon: "target", name: "El mapa del producto", path: "ai-tools/CODEMAP.md", text: "Qué ruta monta qué pantalla, qué endpoints existen y qué exporta cada archivo: va directo en vez de leer carpetas enteras." },
  { id: "contrato", icon: "link", name: "El contrato con el backend", path: "docs/API_CONTRACT.md", text: "Qué espera el frontend; src/mocks/ lo implementa. Por eso una tabla dice lo mismo que la API y no algo inventado." },
  { id: "skills", icon: "bolt", name: "Los procedimientos", path: ".claude/skills/", text: "Las recetas de elegir componentes, nueva pantalla, revisar y documentar." },
];

export function SourcesHub() {
  const [selected, setSelected] = React.useState(SOURCES[0].id);
  const source = SOURCES.find((item) => item.id === selected) ?? SOURCES[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
      <VisualStage className="min-h-[340px]">
        <div className="grid w-full max-w-lg grid-cols-2 gap-3 xl:grid-cols-3">
          {SOURCES.map((item, i) => {
            const isSelected = item.id === source.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item.id)}
                aria-pressed={isSelected}
                className={cn(
                  "dos-rise flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/80 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
                )}
                style={{ "--i": i } as React.CSSProperties}
              >
                <ThemaIcon name={item.icon} className={cn("size-5", isSelected ? "text-primary" : "text-text-secondary")} />
                <span className="text-xs font-semibold text-text-primary">{item.name}</span>
                <span className="break-all font-mono text-[10px] text-text-muted">{item.path}</span>
              </button>
            );
          })}
        </div>
      </VisualStage>
      <div key={source.id} className="dos-rise space-y-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ThemaIcon name={source.icon} className="size-6" />
        </span>
        <h3 className="font-heading text-2xl font-bold tracking-tight text-text-primary">{source.name}</h3>
        <p className="font-mono text-sm text-primary">{source.path}</p>
        <p className="text-[15px] leading-relaxed text-text-secondary">{source.text}</p>
      </div>
    </div>
  );
}

/* ── Avisos ────────────────────────────────────────────────────────────────────────────── */

const MOMENTS: readonly { icon: IconName; when: string; what: string; how: string }[] = [
  { icon: "login", when: "Al abrir la sesión", what: "Avisa si otras copias tienen trabajo que main no tiene.", how: "scripts/estado.mjs" },
  { icon: "chat", when: "En cada pedido", what: "AGENTS.md y CLAUDE.md le recuerdan que toda la interfaz sale del sistema y que los colores son tokens del tema.", how: "AGENTS.md · CLAUDE.md" },
  { icon: "securityLock", when: "Antes de escribir un archivo", what: "Bloquea la escritura si aparece otra librería de interfaz o de iconos. También si ve la paleta cruda de Tailwind, un hex o un tamaño de letra fijado en una pantalla.", how: "scripts/guard-write.mjs" },
  { icon: "check", when: "Al terminar", what: "npm run check repasa lo cambiado y avisa lo que quedó fuera de las reglas; y no deja cerrar con cambios sin commit sin decirlo.", how: "check-design-system.mjs --changed · estado.mjs" },
];

export function HooksTimeline() {
  const [active, setActive] = React.useState(0);
  const moment = MOMENTS[active];
  return (
    <div className="space-y-5">
      <ol className="relative grid grid-cols-4 gap-2">
        <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-5 h-px bg-border" />
        <span
          aria-hidden
          className="absolute left-[12.5%] top-5 h-px w-3/4 origin-left bg-primary transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
          style={{ transform: `scaleX(${active / (MOMENTS.length - 1)})` }}
        />
        {MOMENTS.map((item, i) => (
          <li key={item.when} className="relative flex flex-col items-center gap-2 text-center">
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              aria-label={item.when}
              className={cn(
                "relative z-[1] flex size-10 items-center justify-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i <= active ? "border-primary bg-primary text-primary-foreground" : "border-border/60 bg-surface text-text-muted hover:text-text-primary",
                i === active && "scale-110"
              )}
            >
              <ThemaIcon name={item.icon} className="text-current size-4" />
            </button>
            <span className={cn("text-xs font-medium max-sm:sr-only", i === active ? "text-text-primary" : "text-text-muted")}>{item.when}</span>
          </li>
        ))}
      </ol>
      <div key={active} className="dos-rise mx-auto max-w-2xl space-y-1.5 text-center">
        <p className="text-sm font-semibold text-text-primary">{moment.when}</p>
        <p className="text-[15px] leading-relaxed text-text-secondary">{moment.what}</p>
        <p className="font-mono text-xs text-primary">{moment.how}</p>
      </div>
    </div>
  );
}
