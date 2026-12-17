import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { SelectableRow } from "@/components/selection";
import { IconTile } from "@/components/utility";
import { THEME_PRESETS } from "@/themes";
import { useLocalizer } from "@/i18n";
import { cn } from "@/lib/utils";
import { moveInRadioGroup } from "@/lib/radioGroupKeys";
import { useElementHeight } from "@/lib/useElementHeight";
import { ALL_ENTRIES, findEntry, findGroup } from "../../registry";
import { routeToHash, type DocsRoute } from "../../router";
import { HeroSearch } from "./HeroSearch";
import { LivePreview } from "./LivePreview";
import { Appear, BlockTitle, GlowCard } from "./DosBits";
import { Vapor } from "@/components/atmosphere";
import "./dos.css";

/** Lo que el vapor baja por debajo del hero, disolviéndose sobre el arranque de la sección siguiente. */
const VAPOR_TAIL = 240;

function Hero() {
  const hero = React.useRef<HTMLElement>(null);
  const height = useElementHeight(hero);
  return (
    // Sin `relative`: el vapor cuelga del área que hace scroll, no de la columna de contenido, así cubre
    // todo el ancho hasta el menú en vez de quedar en una caja de 1140 px con franjas oscuras a los lados.
    <section
      ref={hero}
      aria-labelledby="dos-hero-title"
      className="-mx-4 -mt-6 px-4 pb-24 pt-16 sm:-mx-6 sm:px-6 sm:pt-24 lg:-mx-8 lg:-mt-8 lg:px-8"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: height ? height + VAPOR_TAIL : undefined }}>
        {/* «Vapor»: el humo de la toalla caliente con los colores de marca; el cursor lo remueve. */}
        <Vapor shape="full" veil="strong" fade="bottom" />
      </div>

      <div className="relative z-[2] mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="dos-rise inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/70 py-1 pl-1.5 pr-3 text-xs font-medium text-text-secondary backdrop-blur" style={{ "--i": 0 } as React.CSSProperties}>
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <ThemaIcon name="scissors" className="size-3" />
          </span>
          Sistema de diseño de Barberlytics
        </span>
        <h1
          id="dos-hero-title"
          className="dos-rise mt-6 text-balance font-heading text-[clamp(2.6rem,1rem+5vw,5.25rem)] font-bold leading-[0.95] tracking-[-0.035em] text-text-primary"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          ¿Qué vas a <span className="dos-ink">cortar</span> hoy?
        </h1>
        <p className="dos-rise mt-5 max-w-xl text-pretty text-base leading-relaxed text-text-secondary sm:text-lg" style={{ "--i": 2 } as React.CSSProperties}>
          {ALL_ENTRIES.length} piezas, {THEME_PRESETS.length} temas y las reglas para armar cualquier pantalla de la barbería.
        </p>

        <div className="dos-rise mt-10 w-full" style={{ "--i": 3 } as React.CSSProperties}>
          <HeroSearch />
        </div>
      </div>
    </section>
  );
}

/* ── Las familias, con su pieza real en miniatura ──────────────────────────────────────── */

const SHELF: readonly { entry: string; dos?: DocsRoute }[] = [
  { entry: "button", dos: { kind: "component", id: "button" } },
  { entry: "field" },
  { entry: "segmented-control" },
  { entry: "thema-tabs" },
  { entry: "status-badge" },
  { entry: "day-strip" },
  { entry: "ai-button" },
  { entry: "empty-state" },
  { entry: "date-picker" },
  { entry: "progress-ring" },
  { entry: "barber-pole" },
];

function Shelf() {
  const tr = useLocalizer();
  const track = React.useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => track.current?.scrollBy({ left: direction * 360, behavior: "smooth" });
  const items = SHELF.map((item) => ({ ...item, data: findEntry(item.entry) })).filter((item) => item.data);

  return (
    <section aria-labelledby="dos-shelf" className="space-y-6">
      <Appear>
        <BlockTitle
          id="dos-shelf"
          index="02"
          title="Componentes por familia"
          lead="Cada tarjeta es la pieza de verdad, no una captura. Cambia el tema arriba a la derecha y míralas repintarse."
          action={
            <div className="flex items-center gap-2">
              <Button asChild variant="link">
                <a href={routeToHash({ kind: "group", id: "ui" })}>Ver todos</a>
              </Button>
              <Button type="button" variant="outline" size="icon" aria-label="Anteriores" onClick={() => scroll(-1)}>
                <ThemaIcon name="chevronLeft" />
              </Button>
              <Button type="button" variant="outline" size="icon" aria-label="Siguientes" onClick={() => scroll(1)}>
                <ThemaIcon name="chevronRight" />
              </Button>
            </div>
          }
        />
      </Appear>
      <div ref={track} className="-mx-4 sm:-mx-6 lg:-mx-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 sm:px-6 lg:px-8 pb-4 [scrollbar-width:none]">
        {items.map(({ entry, data, dos }, i) => {
          const group = findGroup(data!.group);
          const hash = routeToHash(dos ?? { kind: "component", id: entry });
          return (
            <a
              key={entry}
              href={hash}
              className="group/shelf dos-rise w-[300px] shrink-0 snap-start rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-[340px]"
              style={{ "--i": i } as React.CSSProperties}
            >
              <GlowCard className="h-full p-2 transition-transform duration-300 ease-out-expo group-hover/shelf:-translate-y-1.5">
                <div className="relative h-[200px] rounded-[20px] bg-muted/80 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]">
                  <LivePreview entry={data!} className="absolute inset-0 p-4" />
                  {dos && <span className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">Nuevo</span>}
                </div>
                <div className="flex items-end justify-between gap-3 px-3 pb-2 pt-4">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-lg font-bold text-text-primary">{group ? tr(group.label) : data!.name}</p>
                    <p className="truncate text-xs text-text-muted">{data!.name}</p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border/60 text-text-secondary transition-all duration-300 group-hover/shelf:rotate-[-45deg] group-hover/shelf:border-primary group-hover/shelf:bg-primary group-hover/shelf:text-primary-foreground">
                    <ThemaIcon name="arrowRight" className="size-4" />
                  </span>
                </div>
              </GlowCard>
            </a>
          );
        })}
      </div>
    </section>
  );
}

/* ── Por dónde empezar: lo que vienes a hacer, en cuatro pasos ─────────────────────────── */

interface Step {
  title: string;
  text: string;
  link: string;
  href: string;
}

interface Path {
  id: string;
  icon: IconName;
  title: string;
  hint: string;
  steps: readonly Step[];
}

const guide = (id: string) => routeToHash({ kind: "guide", id });
const foundation = (id: string) => routeToHash({ kind: "foundation", id });

const PATHS: readonly Path[] = [
  {
    id: "pantalla",
    icon: "layers",
    title: "Armar una pantalla",
    hint: "Del molde a la validación",
    steps: [
      { title: "Lee las seis reglas", text: "Lo que hace que una pantalla se vea y se comporte como el resto del producto.", link: "Cómo usar el sistema", href: guide("como-usar") },
      { title: "Elige el molde", text: "Formulario, lista, ventana o panel: los patrones dicen cuál toca y cómo se arma.", link: "Ver formularios", href: guide("formularios") },
      { title: "Arma con piezas del catálogo", text: "Botones, tablas, cajones y avisos salen de @/components; nada hecho a mano.", link: "Ver los componentes", href: routeToHash({ kind: "group", id: "ui" }) },
      { title: "Cierra con la validación", text: "npm run check y npm run verify en verde antes de decir que está listo.", link: "Ver el flujo de trabajo", href: guide("flujo-de-trabajo") },
    ],
  },
  {
    id: "pieza",
    icon: "search",
    title: "Usar una pieza",
    hint: "Encontrarla, entenderla, copiarla",
    steps: [
      { title: "Búscala por lo que hace", text: "Arriba, o con «/» desde cualquier parte: «agenda», «subir foto», «IA».", link: "Ver todas las familias", href: routeToHash({ kind: "group", id: "ui" }) },
      { title: "Abre su ficha", text: "Tipos, anatomía, estados y la pieza en acción, todo con el componente de verdad.", link: "Ver la ficha de Botón", href: routeToHash({ kind: "component", id: "button" }) },
      { title: "Copia el código", text: "Cada ficha trae el import, las props y un «Pruébalo» para jugar con ellas.", link: "Ver la de ButtonGroup", href: routeToHash({ kind: "component", id: "button-group" }) },
      { title: "Revisa su accesibilidad", text: "Contraste, visión del color y foco, medidos en la misma ficha.", link: "Ver estados y feedback", href: guide("estados") },
    ],
  },
  {
    id: "marca",
    icon: "palette",
    title: "Cambiar color o marca",
    hint: "Temas, letra y logo",
    steps: [
      { title: "Entiende el color", text: "Cada color tiene un papel: marca, superficie, texto o estado. Nunca un hex suelto.", link: "Ver el color", href: foundation("colors") },
      { title: "Prueba un tema", text: "Diez presets y uno personalizado, desde el primario o desde el logo.", link: "Ver los temas", href: foundation("themes") },
      { title: "Ajusta la letra", text: "La escala de Heading y Text: títulos con carácter, cuerpo a 13 px.", link: "Ver la tipografía", href: foundation("typography") },
      { title: "Usa la marca", text: "El logo, su construcción, las descargas y la atmósfera del oficio.", link: "Ver la marca", href: foundation("brand") },
    ],
  },
  {
    id: "ia",
    icon: "sparkles",
    title: "Trabajar con la IA",
    hint: "Pedir por lo que se ve",
    steps: [
      { title: "Qué sabe la IA", text: "Lee AGENTS.md y el catálogo de componentes antes de escribir una línea.", link: "Trabajar con la IA", href: guide("trabajar-con-ia") },
      { title: "Pide por lo que se ve", text: "«Una lista de clientes con filtros», no «un div con flex»: ella elige las piezas.", link: "Cómo usar el sistema", href: guide("como-usar") },
      { title: "Revisa contra el sistema", text: "Que cada cosa salga del catálogo, con sus iconos y sus colores del tema.", link: "Ver los botones", href: guide("botones") },
      { title: "Cierra igual que todos", text: "La misma validación: si falla, se arregla; no se desactiva.", link: "Ver el flujo de trabajo", href: guide("flujo-de-trabajo") },
    ],
  },
];

function StartHere() {
  const [selected, setSelected] = React.useState(PATHS[0].id);
  const path = PATHS.find((item) => item.id === selected) ?? PATHS[0];

  return (
    <section aria-labelledby="dos-start" className="space-y-6">
      <Appear>
        <BlockTitle id="dos-start" index="01" title="Por dónde empezar" lead="Elige lo que vienes a hacer: el camino te lleva, en cuatro pasos, a las páginas que lo resuelven." />
      </Appear>
      <Appear>
        <GlowCard className="grid gap-2 p-3 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] md:gap-6 md:p-4">
          <div role="radiogroup" aria-label="¿Qué vienes a hacer?" onKeyDown={moveInRadioGroup} className="flex flex-col gap-1">
            {PATHS.map((item) => (
              <SelectableRow
                key={item.id}
                role="radio"
                checked={item.id === path.id}
                label={item.title}
                size="lg"
                leading={<IconTile icon={<ThemaIcon name={item.icon} />} tone={item.id === path.id ? "primary" : "neutral"} />}
                onClick={() => setSelected(item.id)}
              >
                <span className="text-sm font-semibold text-text-primary">{item.title}</span>
                <span className="text-xs text-text-muted">{item.hint}</span>
              </SelectableRow>
            ))}
          </div>

          {/* El camino: cada paso con su número, unidos por una línea; cambia entero al elegir otro. */}
          <ol key={path.id} aria-label={`Pasos para ${path.title.toLowerCase()}`} className="relative flex flex-col gap-1 border-t border-border/60 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-2">
            {path.steps.map((step, i) => (
              <li key={step.title} className="dos-rise relative flex gap-4 pb-4 last:pb-1" style={{ "--i": i } as React.CSSProperties}>
                {i < path.steps.length - 1 && <span aria-hidden className="absolute left-[15px] top-9 bottom-0 w-px bg-border" />}
                <span
                  className={cn(
                    "relative flex size-8 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold tabular-nums",
                    i === 0 ? "bg-primary text-primary-foreground shadow-glow-brand" : "border border-border bg-surface text-text-secondary"
                  )}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 pt-1">
                  <p className="font-heading text-base font-semibold text-text-primary">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-text-secondary">{step.text}</p>
                  <Button asChild variant="link" size="sm" className="mt-1 h-auto px-0">
                    <a href={step.href}>
                      {step.link} <ThemaIcon name="arrowRight" />
                    </a>
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </GlowCard>
      </Appear>
    </section>
  );
}

export function DosHome() {
  return (
    <div className="space-y-section pb-16">
      <Hero />
      {/* Posicionado para quedar encima de la cola del fondo del hero, que baja hasta aquí. */}
      <div className="relative space-y-section">
        <StartHere />
        <Shelf />
      </div>
    </div>
  );
}
