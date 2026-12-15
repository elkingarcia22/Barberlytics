import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { useLocalizer } from "@/i18n";
import { cn } from "@/lib/utils";
import { ALL_ENTRIES, findEntry, findGroup } from "../../registry";
import { routeToHash, type DocsRoute } from "../../router";
import { HeroSearch } from "./HeroSearch";
import { LivePreview } from "./LivePreview";
import { Appear, BlockTitle, Eyebrow, GlowCard } from "./DosBits";
import { ClipperIntro, ClipperMachine } from "./intros/ClipperIntro";
import { PoleIntro } from "./intros/PoleIntro";
import { HairIntro } from "./intros/HairIntro";
import "./dos.css";

/* ── Las tres propuestas de entrada ────────────────────────────────────────────────────── */

type IntroId = "pasada" | "poste" | "peinado";

const INTROS: readonly { id: IntroId; label: string; hint: string }[] = [
  { id: "pasada", label: "A · La pasada", hint: "Una máquina rapa el buscador de un pase" },
  { id: "poste", label: "B · Poste vivo", hint: "Las franjas del poste ondulan como tela" },
  { id: "peinado", label: "C · Peinado", hint: "Un campo de pelo que se peina con el cursor" },
];

const INTRO_KEY = "thema.dos.intro";

function useIntro(): [IntroId, (id: IntroId) => void] {
  const [intro, setIntro] = React.useState<IntroId>(() => {
    const saved = typeof window === "undefined" ? null : window.localStorage.getItem(INTRO_KEY);
    return INTROS.some((item) => item.id === saved) ? (saved as IntroId) : "pasada";
  });
  const choose = React.useCallback((id: IntroId) => {
    setIntro(id);
    window.localStorage.setItem(INTRO_KEY, id);
  }, []);
  return [intro, choose];
}

function Hero() {
  const [intro, setIntro] = useIntro();
  const [replay, setReplay] = React.useState(0);
  const hero = React.useRef<HTMLElement>(null);
  const searchBox = React.useRef<HTMLDivElement>(null);
  const isPass = intro === "pasada";

  return (
    <section
      ref={hero}
      aria-labelledby="dos-hero-title"
      className="relative isolate -mx-4 -mt-6 px-4 pb-24 pt-16 sm:-mx-6 sm:px-6 sm:pt-24 lg:-mx-8 lg:-mt-8 lg:px-8"
      style={{ "--cut": 1 } as React.CSSProperties}
    >
      {/* Fondo de la propuesta activa, recortado en su capa: la lista del buscador sí puede salirse del hero. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,rgba(var(--color-brand-rgb),0.18),transparent_70%)]" />
        {intro === "poste" && <PoleIntro key="poste" />}
        {intro === "peinado" && <HairIntro key="peinado" partRef={searchBox} />}
        {/* El degradado de la máquina: las franjas cierran el hero como un fade de nuca. */}
        <div className="dos-fade-band absolute inset-x-0 bottom-0 h-24 [--gap:5px]" />
        <div className="dos-fade-band absolute inset-x-0 bottom-0 h-12 [--gap:3px]" />
      </div>
      {isPass && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
          <ClipperIntro heroRef={hero} partRef={searchBox} replay={replay} />
        </div>
      )}

      <div className="relative z-[2] mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="dos-rise inline-flex items-center gap-2 rounded-full border border-border/60 bg-surface/70 py-1 pl-1.5 pr-3 text-xs font-medium text-text-secondary backdrop-blur" style={{ "--i": 0 } as React.CSSProperties}>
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
          <HeroSearch
            ref={searchBox}
            style={isPass ? { clipPath: "inset(-40px calc((1 - var(--cut)) * 100%) -40px -40px round 999px)" } : undefined}
          />
        </div>
      </div>

      {/* El selector de propuestas: es una propuesta, así que se puede comparar en vivo. */}
      <div className="relative z-[1] mx-auto mt-14 flex w-fit flex-wrap items-center justify-center gap-1 rounded-full border border-border/60 bg-surface/80 p-1 backdrop-blur-xl" role="radiogroup" aria-label="Entrada animada">
        {INTROS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={intro === item.id}
            title={item.hint}
            onClick={() => {
              setIntro(item.id);
              setReplay((value) => value + 1);
            }}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              intro === item.id ? "bg-primary text-primary-foreground shadow-glow-brand" : "text-text-secondary hover:text-text-primary"
            )}
          >
            {item.label}
          </button>
        ))}
        {isPass && (
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Repetir la pasada" onClick={() => setReplay((value) => value + 1)}>
            <ThemaIcon name="refresh" />
          </Button>
        )}
      </div>
    </section>
  );
}

/* ── Las familias, con su pieza real en miniatura ──────────────────────────────────────── */

const SHELF: readonly { entry: string; dos?: DocsRoute }[] = [
  { entry: "button", dos: { kind: "dos", id: "boton" } },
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
          index="01"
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
                <div className="relative h-[200px] rounded-[20px] bg-surface-subtle/80 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]">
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

/* ── Los fundamentos, en bento y cada uno con su animación ─────────────────────────────── */

function ColorTile() {
  const { preset, setPreset } = useTheme();
  return (
    <GlowCard className="flex h-full flex-col justify-between gap-6 p-6 lg:row-span-2">
      <div>
        <Eyebrow>Color</Eyebrow>
        <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-text-primary">Un tema, todo el producto.</p>
        <p className="mt-2 text-sm text-text-secondary">Toca un preset: la portada entera cambia con él.</p>
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-[260px]">
        {/* El anillo de presets gira; el activo queda en el centro, grande. */}
        <div className="absolute inset-0 animate-[spin_40s_linear_infinite] motion-reduce:animate-none">
          {THEME_PRESETS.map((item, i) => {
            const angle = (i / THEME_PRESETS.length) * Math.PI * 2;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreset(item.id)}
                aria-label={`Aplicar ${item.name}`}
                title={item.name}
                className={cn("absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-0.5 ring-2 transition-transform hover:scale-125", item.id === preset.id ? "ring-primary" : "ring-transparent")}
                style={{ left: `${50 + Math.cos(angle) * 44}%`, top: `${50 + Math.sin(angle) * 44}%` }}
              >
                <ThemeSwatch preset={item} className="size-8" />
              </button>
            );
          })}
        </div>
        <div className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full bg-brand-gradient text-center text-primary-foreground shadow-glow-brand transition-all duration-700">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-80">Activo</span>
          <span className="font-heading text-lg font-bold leading-tight">{preset.name}</span>
        </div>
      </div>
      <Button asChild className="self-start">
        <a href={routeToHash({ kind: "dos", id: "color" })}>
          Ver el color <ThemaIcon name="arrowRight" />
        </a>
      </Button>
    </GlowCard>
  );
}

function TypeTile() {
  return (
    <a href={routeToHash({ kind: "foundation", id: "typography" })} className="group/type block h-full rounded-3xl">
      <GlowCard className="flex h-full items-center justify-between gap-4 p-6">
        <div>
          <Eyebrow>Tipografía</Eyebrow>
          <p className="mt-2 text-sm text-text-secondary">Títulos con carácter, cuerpo que se lee a 13px.</p>
        </div>
        <span className="font-heading text-[88px] font-bold leading-none tracking-tighter text-text-primary transition-all duration-500 ease-out-expo group-hover/type:italic group-hover/type:tracking-normal">
          Aa
        </span>
      </GlowCard>
    </a>
  );
}

function MotionTile() {
  return (
    <a href={routeToHash({ kind: "foundation", id: "motion" })} className="block h-full rounded-3xl">
      <GlowCard className="h-full p-6">
        <Eyebrow>Movimiento</Eyebrow>
        <p className="mt-2 text-sm text-text-secondary">Rápido al responder, suave al llegar.</p>
        <div className="dos-track relative mt-5 h-10 overflow-hidden rounded-full bg-surface-subtle">
          <span className="absolute left-1 top-1 size-8 animate-[dos-slide_2.4s_cubic-bezier(0.16,1,0.3,1)_infinite_alternate] rounded-full bg-primary shadow-glow-brand motion-reduce:animate-none" />
        </div>
      </GlowCard>
    </a>
  );
}

const ICON_ROW: IconName[] = ["scissors", "barberChair", "mustache", "grooming", "appointment", "cashRegister", "loyalty", "wallet", "calendar", "sparkles", "chart", "users"];

function IconTile() {
  return (
    <a href={routeToHash({ kind: "foundation", id: "icons" })} className="block h-full rounded-3xl">
      <GlowCard className="h-full overflow-hidden py-6">
        <div className="px-6">
          <Eyebrow>Iconos</Eyebrow>
          <p className="mt-2 text-sm text-text-secondary">Hugeicons y los del oficio, con un solo nombre.</p>
        </div>
        <div className="mt-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
          <div className="dos-marquee flex w-max gap-3">
            {[...ICON_ROW, ...ICON_ROW].map((name, i) => (
              <span key={`${name}-${i}`} className="flex size-12 items-center justify-center rounded-2xl border border-border/60 bg-surface-subtle text-text-primary">
                <ThemaIcon name={name} className="size-5" />
              </span>
            ))}
          </div>
        </div>
      </GlowCard>
    </a>
  );
}

function BrandTile() {
  return (
    <a href={routeToHash({ kind: "dos", id: "marca" })} className="group/brand block h-full rounded-3xl">
      <GlowCard className="relative flex h-full flex-col justify-between gap-6 overflow-hidden bg-nav p-6 text-nav-foreground">
        <div aria-hidden className="dos-pole absolute -right-10 top-0 h-full w-16 rotate-12 opacity-80" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-nav-foreground/70">Marca</p>
          <p className="mt-2 max-w-[16rem] text-sm text-nav-foreground/80">El logo, su construcción y la atmósfera del oficio.</p>
        </div>
        <BarberlyticsLogo height={34} className="relative transition-transform duration-500 ease-out-expo group-hover/brand:translate-x-2" />
      </GlowCard>
    </a>
  );
}

function ClipperTile() {
  return (
    <a href={routeToHash({ kind: "dos", id: "boton" })} className="group/btn block h-full rounded-3xl">
      <GlowCard className="flex h-full flex-col justify-between gap-4 p-6">
        <div>
          <Eyebrow>Ficha nueva</Eyebrow>
          <p className="mt-2 font-heading text-2xl font-bold tracking-tight text-text-primary">El botón, contado con piezas vivas.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button size="lg" tabIndex={-1}>
            Guardar cita
          </Button>
          <Button size="lg" variant="outline" tabIndex={-1}>
            Cancelar
          </Button>
          <ClipperMachine className="ml-auto hidden scale-[0.45] opacity-60 transition-opacity group-hover/btn:opacity-100 xl:block" />
        </div>
      </GlowCard>
    </a>
  );
}

function Foundations() {
  return (
    <section aria-labelledby="dos-foundations" className="space-y-6">
      <Appear>
        <BlockTitle index="02" title="Los fundamentos" lead="Lo que no se ve pero lo decide todo. Cada tarjeta se mueve como su fundamento." />
      </Appear>
      <Appear>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          <ColorTile />
          <div className="lg:col-span-2"><ClipperTile /></div>
          <TypeTile />
          <MotionTile />
          <IconTile />
          <div className="lg:col-span-1"><BrandTile /></div>
        </div>
      </Appear>
    </section>
  );
}

/* ── El pie: las cifras, en una cinta ──────────────────────────────────────────────────── */

const WORDS = ["Agenda", "Cobro", "Clientes", "Fidelización", "Nómina", "Reserva online", "Front desk", "Equipo", "Servicios", "Productos"];

function Ribbon() {
  return (
    <div aria-hidden className="-mx-4 sm:-mx-6 lg:-mx-8 overflow-hidden border-y border-border/60 bg-surface/60 py-5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="dos-marquee flex w-max items-center gap-10">
        {[...WORDS, ...WORDS].map((word, i) => (
          <span key={`${word}-${i}`} className="flex items-center gap-10 font-heading text-3xl font-bold tracking-tight text-text-primary/80">
            {word}
            <ThemaIcon name="scissors" className="size-5 text-primary" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function DosHome() {
  return (
    <div className="space-y-section pb-16">
      <Hero />
      <Shelf />
      <Ribbon />
      <Foundations />
    </div>
  );
}
