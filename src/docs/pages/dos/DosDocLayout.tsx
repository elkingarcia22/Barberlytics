import * as React from "react";
import { MOBILE_SECTION_ID, mobileNotesFor } from "../../mobileNotes";
import { MobileNotesSection } from "../../mobileNotes/MobileNotesSection";
import { pageHash, useHashRoute, type DocsRoute } from "../../router";
import { useShowcaseMode } from "../../showcase";
import { DOC_SECTION_EVENT, goToDocSection } from "./docSection";
import { ThemaIcon } from "@/icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "./dos.css";

/**
 * El molde de una ficha del diseño nuevo. La página no es un rollo de texto: se parte en
 * **grupos** (Uso, Qué hacer, Código, Accesibilidad, Historial) y solo se ve uno a la vez. El
 * índice de la derecha cambia de grupo y, dentro del activo, salta entre sus secciones y marca
 * la que se está leyendo. Así el scroll de una ficha es el de un grupo, no el de todo.
 */
export interface DosSection {
  id: string;
  /**
   * Otros ids que llevan a esta sección: los de las pestañas que vive dentro («glosario», «verbos»…).
   * `goToDocSection` con uno de ellos abre el grupo y baja hasta aquí; la pestaña la elige la pieza.
   */
  aliases?: string[];
  title: string;
  lead?: string;
  content: React.ReactNode;
}

export interface DosGroup {
  id: string;
  label: string;
  sections: DosSection[];
}

export interface DosDocLayoutProps {
  title: string;
  /** Qué es y para qué sirve. Se lee entera: en dos o tres líneas si hace falta. */
  lead: React.ReactNode;
  /** Estado, piezas, variantes… al lado del título. */
  chips?: React.ReactNode;
  /** A la derecha de la cabecera. */
  actions?: React.ReactNode;
  /** Debajo de la descripción, cerrando el encabezado: lo que cambia cómo se lee toda la ficha (Web · Móvil). */
  toolbar?: React.ReactNode;
  groups: DosGroup[];
}

function useActiveSection(ids: string[]): string | undefined {
  const key = ids.join("|");
  // El activo se guarda con la lista a la que pertenece: al cambiar de grupo vuelve solo al primero.
  const [state, setState] = React.useState<{ key: string; id: string | undefined }>({ key, id: ids[0] });
  React.useEffect(() => {
    const list = key.split("|");
    const nodes = list.map((id) => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          if (record.isIntersecting) visible.add(record.target.id);
          else visible.delete(record.target.id);
        }
        const first = list.find((id) => visible.has(id));
        if (first) setState({ key, id: first });
      },
      { rootMargin: "-18% 0px -62% 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [key]);
  return state.key === key ? state.id : ids[0];
}

/** Detrás de lo que enseña la página y antes de sus reglas, su accesibilidad y su código. */
const CLOSING_GROUPS: readonly string[] = ["reglas", "accesibilidad", "codigo", "como-se-usa"];

/** Suma «En móvil» a los fundamentos y a las guías que tienen notas (`mobileNotes/`). */
function useGroupsWithMobile(groups: DosGroup[], route: DocsRoute): DosGroup[] {
  const showcase = useShowcaseMode();
  const notes = showcase ? undefined : mobileNotesFor(route);
  return React.useMemo(() => {
    if (!notes) return groups;
    const mobile: DosGroup = {
      id: "movil",
      label: "En móvil",
      sections: [{ id: MOBILE_SECTION_ID, title: "En móvil", lead: notes.lead, content: <MobileNotesSection notes={notes} /> }],
    };
    const closing = groups.findIndex((group) => CLOSING_GROUPS.includes(group.id));
    const at = closing > 0 ? closing : groups.length;
    return [...groups.slice(0, at), mobile, ...groups.slice(at)];
  }, [groups, notes]);
}

export function DosDocLayout({ title, lead, chips, actions, toolbar, groups: ownGroups }: DosDocLayoutProps) {
  const { route } = useHashRoute();
  const groups = useGroupsWithMobile(ownGroups, route);
  const [groupId, setGroupId] = React.useState(groups[0]?.id);
  const group = groups.find((item) => item.id === groupId) ?? groups[0];
  const active = useActiveSection(group.sections.map((section) => section.id));
  const reduced = useReducedMotion();
  const top = React.useRef<HTMLDivElement>(null);

  const goToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  const goToGroup = (id: string) => {
    setGroupId(id);
    top.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  // Otra pieza pide una sección (`goToDocSection`): se abre su grupo y, ya montada, se baja hasta ella.
  const [pending, setPending] = React.useState<string | null>(null);
  React.useEffect(() => {
    const onSection = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const owns = (section: DosSection) => section.id === id || Boolean(section.aliases?.includes(id));
      const owner = groups.find((item) => item.sections.some(owns));
      const section = owner?.sections.find(owns);
      if (!owner || !section) return;
      setGroupId(owner.id);
      setPending(section.id);
    };
    window.addEventListener(DOC_SECTION_EVENT, onSection);
    return () => window.removeEventListener(DOC_SECTION_EVENT, onSection);
  }, [groups]);
  // Un enlace con sección (`#/foundations/motion/curvas`) abre ahí, al llegar y con la página ya abierta.
  const page = pageHash(route);
  const linked = "section" in route ? route.section : undefined;
  React.useEffect(() => {
    if (linked) goToDocSection(linked);
  }, [page, linked]);
  React.useEffect(() => {
    if (!pending) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(pending)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      setPending(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pending, groupId, reduced]);
  const index = groups.findIndex((item) => item.id === group.id);
  const next = groups[index + 1];

  return (
    <div className="pb-16">
      {/* La cabecera va suelta sobre el fondo de la página (la niebla la pone el marco). Sin
          sobretítulo (eso lo dicen las migas del marco): título con sus chips al lado, las
          acciones a la derecha y la descripción debajo, entera. */}
      <header className="relative mb-10 pt-2">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="min-w-0 md:flex-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className="dos-rise font-heading text-[clamp(2.2rem,1.5rem+2vw,3.25rem)] font-bold leading-none tracking-[-0.035em] text-text-primary" style={{ "--i": 0 } as React.CSSProperties}>
                {title}
              </h1>
              {chips && (
                <div className="dos-rise flex flex-wrap items-center gap-2" style={{ "--i": 1 } as React.CSSProperties}>
                  {chips}
                </div>
              )}
            </div>
          </div>
          {actions && (
            <div className="dos-rise flex shrink-0 flex-wrap items-center gap-2" style={{ "--i": 3 } as React.CSSProperties}>
              {actions}
            </div>
          )}
        </div>
        <p className="dos-rise mt-4 max-w-3xl text-pretty text-base leading-relaxed text-text-secondary" style={{ "--i": 2 } as React.CSSProperties}>
          {lead}
        </p>
        {toolbar && (
          <div className="dos-rise mt-6" style={{ "--i": 3 } as React.CSSProperties}>
            {toolbar}
          </div>
        )}
      </header>

      <div ref={top} className="scroll-mt-24" />

      {/* En pantallas chicas el índice es una pista de pestañas arriba. */}
      <nav aria-label="Grupos de la ficha" className="sticky top-0 z-sticky -mx-4 mb-8 flex gap-1 overflow-x-auto border-b border-border/60 bg-background/85 px-4 py-2 backdrop-blur-xl lg:hidden">
        {groups.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => goToGroup(item.id)}
            aria-pressed={item.id === group.id}
            className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors", item.id === group.id ? "bg-primary text-primary-foreground" : "text-text-secondary hover:bg-muted")}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div key={group.id} className="min-w-0 space-y-20">
          {group.sections.map((section, i) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="dos-rise scroll-mt-24" style={{ "--i": Math.min(i, 3) } as React.CSSProperties}>
              <div className="mb-6 max-w-2xl">
                <h2 id={`${section.id}-title`} className="font-heading text-[clamp(1.5rem,1.1rem+1vw,2.1rem)] font-bold tracking-tight text-text-primary">
                  {section.title}
                </h2>
                {section.lead && <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">{section.lead}</p>}
              </div>
              {section.content}
            </section>
          ))}

          {next && (
            <button
              type="button"
              onClick={() => goToGroup(next.id)}
              className="group/next flex w-full items-center justify-between rounded-3xl border border-border/60 bg-card/70 p-6 text-left transition-all hover:border-primary/60 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>
                <span className="block text-xs font-medium text-text-muted">Sigue con</span>
                <span className="mt-1 block font-heading text-2xl font-bold text-text-primary">{next.label}</span>
              </span>
              <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover/next:translate-x-1">
                <ThemaIcon name="arrowRight" className="text-current size-5" />
              </span>
            </button>
          )}
        </div>

        {/* El índice agrupado: un grupo abierto con sus secciones, los demás cerrados. */}
        <aside className="hidden lg:block">
          <nav aria-label="En esta ficha" className="sticky top-6 space-y-1">
            {groups.map((item) => {
              const isOpen = item.id === group.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => goToGroup(item.id)}
                    aria-expanded={isOpen}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isOpen ? "bg-surface-muted text-text-primary" : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {item.label}
                    <span className="text-[11px] font-normal text-text-muted">{item.sections.length}</span>
                  </button>
                  {isOpen && (
                    <ul className="dos-rail relative my-2 ml-4 space-y-0.5">
                      {item.sections.map((section) => {
                        const isActive = section.id === active;
                        return (
                          <li key={section.id} className="relative">
                            {isActive && <span className="absolute -left-px top-1 h-[calc(100%-8px)] w-0.5 rounded-full bg-primary transition-all" />}
                            <button
                              type="button"
                              onClick={() => goToSection(section.id)}
                              aria-current={isActive ? "location" : undefined}
                              className={cn("block w-full rounded-md py-1.5 pl-4 pr-2 text-left text-[13px] transition-colors", isActive ? "font-medium text-primary" : "text-text-muted hover:text-text-primary")}
                            >
                              {section.title}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>
      </div>
    </div>
  );
}

/** Un chip de la cabecera. */
export function DosChip({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/70 px-3 py-1 text-xs font-medium text-text-secondary backdrop-blur">
      {icon}
      {children}
    </span>
  );
}

/** Copiar al portapapeles con confirmación visible en el propio botón. */
export function CopyAction({ text, label, variant = "outline" }: { text: string; label: string; variant?: "outline" | "default" | "ghost" }) {
  const [done, setDone] = React.useState(false);
  return (
    <Button
      type="button"
      variant={variant}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(
          () => {
            setDone(true);
            window.setTimeout(() => setDone(false), 1600);
          },
          () => setDone(false)
        );
      }}
    >
      <ThemaIcon name={done ? "check" : "copy"} />
      {done ? "Copiado" : label}
    </Button>
  );
}

export interface CopyOption {
  /** «Web» o «Móvil». */
  label: string;
  /** Lo que se copia, en una línea, para elegir sin dudar. */
  hint?: string;
  /** Lo que se copia; si hay que traerlo (un Markdown publicado), una función que lo devuelve. */
  text: string | (() => Promise<string>);
  /** A la vista pero sin copiar: lo que aún no existe dice por qué en `hint`. */
  disabled?: boolean;
}

/**
 * El mismo botón de copiar, con menú cuando hay más de una versión (la de la web y la de la app):
 * se elige en la lista y se copia. Con una sola opción es el botón de siempre.
 */
export function CopyMenu({ label, options, variant = "outline" }: { label: string; options: readonly CopyOption[]; variant?: "outline" | "default" | "ghost" }) {
  const [done, setDone] = React.useState(false);
  const only = options[0];
  if (options.length === 1 && only && typeof only.text === "string" && !only.disabled) return <CopyAction text={only.text} label={label} variant={variant} />;
  const copy = (source: CopyOption["text"]) => {
    const read = typeof source === "string" ? Promise.resolve(source) : source();
    void read.then((text) => navigator.clipboard?.writeText(text)).then(
      () => {
        setDone(true);
        window.setTimeout(() => setDone(false), 1600);
      },
      () => setDone(false)
    );
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant={variant}>
          <ThemaIcon name={done ? "check" : "copy"} />
          {done ? "Copiado" : label}
          <ThemaIcon name="chevronDown" className="size-3.5 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {options.map((option) => (
          <DropdownMenuItem key={option.label} disabled={option.disabled} onSelect={() => copy(option.text)} className="flex-col items-start gap-0.5">
            <span className="font-medium">{option.label}</span>
            {option.hint && <span className={cn("w-full text-[11px] text-text-muted", option.disabled ? "whitespace-normal" : "truncate font-mono")}>{option.hint}</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
