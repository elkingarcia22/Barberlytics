import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction } from "../dos/DosDocLayout";
import { FlowHero } from "./trabajo/FlowHero";
import { CommandLights, MainTrack } from "./trabajo/FlowParts";
import { GuideMobilePart, GuideNext, GuidePart } from "./trabajo/GuidePart";
import { ReviewChecklist } from "./trabajo/ReviewChecklist";
import { CHECK_CODE } from "./trabajo/flowCode";

/**
 * «Flujo de trabajo»: cómo se suma una pantalla nueva, del archivo al enlace. No usa el molde de
 * las fichas: es un recorrido de arriba abajo. La portada es la pantalla como capas hacia el frente;
 * debajo, los tres comandos como luces, el camino a main como una vía y la revisión en tres tamaños.
 * El ejemplo arma «Recordatorios» (los avisos por SMS y correo antes de la cita).
 */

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
  return (
    <article className="space-y-24 pb-16">
      <FlowHero
        actions={
          <>
            <CopyAction text={CHECK_CODE} label="Copiar la validación" />
            <Button asChild variant="ghost">
              <a href="#/guides/trabajar-con-ia">
                Trabajar con la IA <ThemaIcon name="arrowRight" />
              </a>
            </Button>
          </>
        }
      />

      <GuidePart id="validar" n="01 — Validar" title="Tres luces" lead="Si una se pone en rojo, se arregla; no se apaga. Toca una para correrla.">
        <CommandLights />
      </GuidePart>

      <GuidePart id="entregar" n="02 — Entregar" title="El camino a main" lead="main es la única fuente de verdad: lo que no llega ahí no lo ve nadie.">
        <MainTrack />
      </GuidePart>

      <GuidePart id="revisar" n="03 — Mírala" title="Claro, oscuro y angosto" lead="Marca una casilla y la muestra cambia para que la revises.">
        <ReviewChecklist />
      </GuidePart>

      <GuidePart id="haz" n="04 — Lo que se cuela" title="Haz y evita" lead="Arrastra la línea o toca «Ver cómo se hace».">
        <DosCompare cases={CASES} />
      </GuidePart>

      <GuideMobilePart n="05" />

      <GuideNext
        links={[
          { icon: "sparkles", title: "Trabajar con la IA", text: "Cómo pedirle una pantalla.", href: "#/guides/trabajar-con-ia" },
          { icon: "book", title: "Cómo usar el sistema", text: "Las seis reglas.", href: "#/guides/como-usar" },
          { icon: "layers", title: "Los componentes", text: "Las piezas con las que se arma todo.", href: "#/" },
        ]}
      />
    </article>
  );
}
