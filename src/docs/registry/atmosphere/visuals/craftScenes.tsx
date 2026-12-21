import * as React from "react";
import { BarberGlyph, BarberPole, CutLine, Enter, Foil, Marquee, RotatingSeal } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { TRADE_WORDS } from "../fixtures";
import { BookingFrame, LandingFrame } from "./sceneFrame";
import { Replay } from "./shared";

/**
 * Anatomías y escenas de «En acción» de la personalidad del oficio: poste, corte, ticker, glifos,
 * sello, lámina y la entrada de la portada. Todas viven en la landing o en piezas de marca.
 */

/* ── Anatomías ─────────────────────────────────────────────────────────────────────────── */

/** BarberGlyph: la navaja detrás de una sección, recortada por el borde. */
export function BarberGlyphAnatomy() {
  return (
    <div className="relative isolate h-[220px] w-full max-w-md overflow-hidden rounded-2xl bg-background">
      <BarberGlyph data-anatomy-part="1" kind="razor" rotate={-8} className="absolute -bottom-8 -left-12 w-[20rem] text-text-primary opacity-[0.12]" />
      <span aria-hidden data-anatomy-part="2" className="pointer-events-none absolute bottom-0 left-0 h-16 w-10" />
      <div data-anatomy-part="3" className="relative ml-auto flex h-full w-1/2 flex-col justify-center gap-1 p-5">
        <Heading level={4}>El acuerdo</Heading>
        <Text variant="muted">Lo que ponemos y lo que pedimos.</Text>
      </div>
    </div>
  );
}

/** Foil: la palabra de marca dentro del titular de la portada. */
export function FoilAnatomy() {
  return (
    <div className="flex max-w-md flex-col gap-3 text-center">
      <Heading level={2}>
        <span data-anatomy-part="2">Tu barbería, </span>
        <Foil data-anatomy-part="1" as="em">contigo</Foil>.
      </Heading>
      <Text data-anatomy-part="3" variant="muted">La entrenamos con veinte barberías antes de abrirla.</Text>
    </div>
  );
}

/* ── En acción ─────────────────────────────────────────────────────────────────────────── */

const BETA_POINTS = ["Agenda que se llena sola", "Caja cuadrada al cierre", "Aviso del cliente que se va"] as const;

/** La sección «Beta privada» de la landing: el poste de pie junto al titular. */
export function BarberPoleInAction() {
  return (
    <LandingFrame>
      <div className="flex items-stretch gap-6 p-8">
        <BarberPole className="hidden shrink-0 self-stretch sm:flex" />
        <div className="flex flex-col gap-3">
          <Text variant="eyebrow">Beta privada</Text>
          <Heading level={2}>Tu barbería, con IA.</Heading>
          <ul className="flex flex-col gap-1.5">
            {BETA_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2 text-sm text-text-secondary"><ThemaIcon name="check" size="sm" tone="primary" />{point}</li>
            ))}
          </ul>
          <Button className="mt-2 self-start">Pedir invitación</Button>
        </div>
      </div>
    </LandingFrame>
  );
}

/** Dos secciones de la landing separadas por el corte; se repite para que se vea. */
export function CutLineInAction() {
  return (
    <LandingFrame>
      <div className="flex flex-col p-8">
        <div className="flex flex-col gap-1">
          <Text variant="eyebrow">01 · Quién eres aquí</Text>
          <Heading level={4}>Barbero, dueño, recepción o las tres.</Heading>
        </div>
        <div className="my-8"><Replay ms={4200}><CutLine /></Replay></div>
        <div className="flex flex-col gap-1">
          <Text variant="eyebrow">02 · El camino</Text>
          <Heading level={4}>Agenda en enero, caja en marzo.</Heading>
        </div>
      </div>
    </LandingFrame>
  );
}

/** La portada de la landing: el ticker del oficio cierra el hero. */
export function MarqueeInAction() {
  return (
    <LandingFrame>
      <div className="flex flex-col items-center gap-3 px-8 pb-6 pt-10 text-center">
        <Heading level={2}>Hecha para el oficio.</Heading>
        <Text variant="muted" className="max-w-sm">Habla como se habla en la silla: fade, taper, cierre de caja.</Text>
        <Button className="mt-2">Ver cómo funciona</Button>
      </div>
      <Marquee items={TRADE_WORDS} className="w-full" />
    </LandingFrame>
  );
}

const PROMISES = ["Te escuchamos cada semana.", "Tu barbería usa la beta gratis.", "Decides qué sale primero."] as const;

/** La sección «El acuerdo» de la landing: la navaja como textura detrás del texto. */
export function BarberGlyphInAction() {
  return (
    <LandingFrame>
      <BarberGlyph kind="razor" rotate={-8} className="pointer-events-none absolute -bottom-10 -left-16 hidden w-[26rem] text-text-primary opacity-[0.06] sm:block" />
      <div className="relative flex flex-col gap-3 p-8 sm:pl-[45%]">
        <Text variant="eyebrow">03 · El acuerdo</Text>
        <Heading level={3}>Lo que ponemos</Heading>
        <ul className="flex flex-col gap-1.5">
          {PROMISES.map((promise) => <li key={promise} className="text-sm text-text-secondary">{promise}</li>)}
        </ul>
      </div>
    </LandingFrame>
  );
}

/** La invitación a la cohorte: el sello arriba y lo mismo escrito debajo. */
export function RotatingSealInAction() {
  return (
    <BookingFrame>
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <RotatingSeal size={120} text="Cohorte 01 · Solo por invitación ·" />
        <Text variant="eyebrow">Cohorte 01 · Solo por invitación</Text>
        <Heading level={3}>Mateo te invitó a la beta</Heading>
        <Text variant="muted">Barbería La Esquina entra con las primeras veinte.</Text>
        <Button className="mt-2 w-full">Aceptar invitación</Button>
      </div>
    </BookingFrame>
  );
}

/** El hero de la landing: una sola palabra en lámina. */
export function FoilInAction() {
  return (
    <LandingFrame>
      <div className="flex flex-col items-center gap-3 px-8 py-12 text-center">
        <Text variant="eyebrow">Beta privada</Text>
        <Heading level={1}>La entrenamos <Foil as="em">contigo</Foil>.</Heading>
        <Text variant="lead" className="max-w-md">Cada semana una barbería de la cohorte decide qué aprende la IA.</Text>
        <Button className="mt-2">Pedir invitación</Button>
      </div>
    </LandingFrame>
  );
}

/** La portada de la landing al cargar: cada bloque entra escalonado. «Recargar» la vuelve a abrir. */
export function EnterInAction() {
  const [visit, setVisit] = React.useState(0);
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <LandingFrame key={visit}>
        <div className="flex flex-col items-center gap-3 px-8 py-12 text-center">
          <Enter><Text variant="eyebrow">Beta privada · Solo por invitación</Text></Enter>
          <Enter delay={60}><Heading level={2}>Una IA que trabaja para tu barbería.</Heading></Enter>
          <Enter delay={120}><Text variant="lead">Pocas sillas, mucha voz.</Text></Enter>
          <Enter delay={180}><Button>Entrar al canal privado</Button></Enter>
        </div>
      </LandingFrame>
      <Button size="sm" variant="outline" onClick={() => setVisit((value) => value + 1)}>
        <ThemaIcon name="refresh" />
        Recargar la portada
      </Button>
    </div>
  );
}
