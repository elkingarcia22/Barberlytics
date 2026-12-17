import * as React from "react";
import { Vapor } from "@/components/atmosphere";
import { THEME_PRESETS } from "@/themes";
import { cn } from "@/lib/utils";
import { useElementHeight } from "@/lib/useElementHeight";
import { VahoLogo } from "../../../components/VahoLogo";
import { ALL_ENTRIES } from "../../../registry";
import { HeroSearch } from "../HeroSearch";
import { SmokeMark } from "./SmokeMark";
import { useHomeIntro } from "./useHomeIntro";

/** Lo que el vapor baja por debajo del hero, disolviéndose sobre el arranque de la sección siguiente. */
const VAPOR_TAIL = 240;

/**
 * La portada de la doc, con la marca de protagonista. Al cargar, el humo se condensa en la V en el
 * centro, la V hace sitio, el nombre sale hacia la derecha y entonces llegan el humo de fondo, la
 * pregunta y el buscador. Cualquier gesto la termina; tocar el logo la repite.
 */
export function HomeHero() {
  const hero = React.useRef<HTMLElement>(null);
  const mark = React.useRef<HTMLSpanElement>(null);
  const height = useElementHeight(hero);
  const { phase, take, onFormed, replay } = useHomeIntro();
  const isDone = phase === "done";
  const rise = (order: number) => ({ className: isDone ? "dos-rise" : "opacity-0", style: { "--i": order } as React.CSSProperties });

  return (
    // Sin `relative`: el vapor cuelga del área que hace scroll, no de la columna de contenido, así cubre
    // todo el ancho hasta el menú en vez de quedar en una caja de 1140 px con franjas oscuras a los lados.
    <section
      ref={hero}
      data-intro={phase}
      aria-labelledby="dos-hero-title"
      className="home-hero -mx-4 -mt-6 px-4 pb-24 pt-14 sm:-mx-6 sm:px-6 sm:pt-20 lg:-mx-8 lg:-mt-8 lg:px-8"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: height ? height + VAPOR_TAIL : undefined }}>
        {/* «Vapor»: el humo de la toalla caliente con los colores de marca; el cursor lo remueve. */}
        <div className="home-vapor absolute inset-0">
          <Vapor shape="full" veil="strong" fade="bottom" />
        </div>
        {!isDone && (
          <div className="home-smoke absolute inset-0">
            <SmokeMark key={take} target={mark} onFormed={onFormed} />
          </div>
        )}
      </div>

      <div className="relative z-[2] mx-auto flex max-w-3xl flex-col items-center text-center">
        <h1 id="dos-hero-title" className="home-lockup">
          <span className="sr-only">Vaho, sistema de diseño</span>
          <button
            type="button"
            onClick={replay}
            aria-label="Ver la entrada otra vez"
            className="flex items-center rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span ref={mark} className="home-mark">
              <VahoLogo className="size-full" />
            </span>
            <span aria-hidden className="home-name font-heading font-semibold lowercase text-text-primary">
              vaho
            </span>
          </button>
        </h1>

        <p style={rise(0).style} className={cn("mt-4 text-balance font-heading text-2xl font-semibold tracking-tight text-text-primary sm:text-4xl", rise(0).className)}>
          ¿Qué vas a <span className="dos-ink">cortar</span> hoy?
        </p>
        <p style={rise(1).style} className={cn("mt-3 max-w-xl text-pretty text-base leading-relaxed text-text-secondary sm:text-lg", rise(1).className)}>
          El sistema de diseño de Barberlytics: {ALL_ENTRIES.length} piezas, {THEME_PRESETS.length} temas y las reglas para armar cualquier pantalla de la barbería.
        </p>
        <div style={rise(2).style} className={cn("mt-10 w-full", rise(2).className)}>
          <HeroSearch />
        </div>
      </div>
    </section>
  );
}
