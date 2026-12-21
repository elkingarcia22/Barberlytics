import * as React from "react";
import { Grain, HairBurst, HairCanvas, Halo, PoleRing, Vapor, Vignette } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemaIcon } from "@/icons";
import { BookingFrame, LandingFrame } from "./sceneFrame";
import { useReplayKey } from "./shared";

/**
 * Anatomías y escenas de «En acción» de los fondos: cabello, ráfaga, grano, viñeta, halo, vapor y
 * rueda. Las partes se marcan con `data-anatomy-part`: el escenario pone el número y la destaca.
 */

/** Una zona del fondo que se señala en la anatomía: no pinta nada, solo dice dónde está la parte. */
function Zone({ part, className }: { part: number; className: string }) {
  return <span aria-hidden data-anatomy-part={part} className={`pointer-events-none absolute ${className}`} />;
}

/* ── Anatomías ─────────────────────────────────────────────────────────────────────────── */

/** HairBurst: la tarjeta de confirmación con la ráfaga que se repite sola. */
export function HairBurstAnatomy() {
  const shot = useReplayKey(6500);
  return (
    <div className="relative isolate w-full max-w-sm overflow-hidden rounded-3xl border border-border/60 bg-surface">
      <div data-anatomy-part="1" className="flex h-12 items-center justify-center border-b border-border text-sm font-semibold text-text-primary">Barbería La Esquina</div>
      <HairBurst key={shot} scissors cutY={48} density={8} />
      <Zone part={2} className="inset-x-6 bottom-20 top-16" />
      <div className="relative flex flex-col gap-2 p-5">
        <p data-anatomy-part="3" className="font-heading text-base font-semibold text-text-primary">¡Listo, tu cita quedó agendada!</p>
        <p className="text-xs text-text-muted">Sábado 20 dic · 10:30 con Mateo</p>
        <Button data-anatomy-part="4" size="sm" variant="outline" className="mt-2 self-start">Ver mis citas</Button>
      </div>
    </div>
  );
}

/** Grain: la luz del halo, el fondo plano y el contenido delante. */
export function GrainAnatomy() {
  return (
    <div className="relative isolate h-[220px] w-full max-w-md overflow-hidden rounded-2xl bg-background">
      <Halo x="18%" y="0%" size="26rem 16rem" strength={0.26} />
      <Grain />
      <Zone part={1} className="left-4 top-4 h-20 w-40 rounded-xl" />
      <Zone part={2} className="bottom-4 right-4 h-20 w-36 rounded-xl" />
      <div className="relative flex h-full items-center justify-center p-6">
        <div data-anatomy-part="3" className="text-center">
          <Heading level={4}>Tu barbería, con IA.</Heading>
          <Text variant="muted">El texto va encima, sin grano.</Text>
        </div>
      </div>
    </div>
  );
}

/** Vignette: los bordes que se hunden, el centro limpio y el contenido delante. */
export function VignetteAnatomy() {
  return (
    <div className="relative isolate h-[220px] w-full max-w-md overflow-hidden rounded-2xl bg-background">
      <Vignette />
      <Zone part={1} className="bottom-0 left-0 h-20 w-28 rounded-tr-[3rem]" />
      <Zone part={2} className="left-1/2 top-[38%] h-24 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      <div className="relative flex h-full items-end justify-center p-6">
        <p data-anatomy-part="3" className="font-heading text-base font-semibold text-text-primary">El centro respira</p>
      </div>
    </div>
  );
}

/* ── En acción ─────────────────────────────────────────────────────────────────────────── */

/** La portada de la landing: el cabello cae detrás del titular. */
export function HairCanvasInAction() {
  return (
    <LandingFrame bodyClassName="min-h-[300px]">
      <HairCanvas />
      <div className="relative flex min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center">
        <Text variant="eyebrow">Beta privada · Cohorte 01</Text>
        <Heading level={2}>Construido con barberos.</Heading>
        <Text variant="lead" className="max-w-sm">Una IA que llena tu agenda, cuadra la caja y te avisa qué cliente se te está yendo.</Text>
        <Button className="mt-2">Pedir invitación</Button>
      </div>
    </LandingFrame>
  );
}

/** El cierre de la landing: el halo sube desde abajo y la rueda gira detrás. */
export function PoleRingInAction() {
  return (
    <LandingFrame bodyClassName="min-h-[300px]">
      <Halo x="50%" y="100%" size="40rem 20rem" strength={0.22} />
      <PoleRing size={460} opacity={0.6} />
      <div className="relative flex min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center">
        <Heading level={2}>La construimos juntos.</Heading>
        <Text variant="muted">Quedan 6 cupos en la cohorte de enero.</Text>
        <Button className="mt-2">Entrar al canal privado</Button>
      </div>
    </LandingFrame>
  );
}

/** El acceso a la app: grano y halo en la página; la tarjeta del formulario, limpia encima. */
export function GrainInAction() {
  const id = React.useId();
  return (
    <div className="relative isolate flex min-h-[320px] w-full max-w-2xl items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-background p-6 shadow-premium">
      <Halo x="12%" y="-10%" size="40rem 26rem" strength={0.18} />
      <Grain />
      <Card className="relative flex w-full max-w-xs flex-col gap-3 p-5">
        <div>
          <Heading level={4}>Entra a tu barbería</Heading>
          <Text variant="caption">Te mandamos un código por SMS.</Text>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-phone`}>Celular</Label>
          <Input id={`${id}-phone`} inputMode="tel" placeholder="300 123 4567" />
        </div>
        <Button>Recibir código</Button>
      </Card>
    </div>
  );
}

/** La portada de la landing con su fondo completo: halo, grano y viñeta. */
export function VignetteInAction() {
  return (
    <LandingFrame bodyClassName="min-h-[300px]">
      <Halo x="50%" y="10%" size="40rem 22rem" strength={0.18} />
      <Grain />
      <Vignette />
      <div className="relative flex min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center">
        <Text variant="eyebrow">Solo por invitación</Text>
        <Heading level={2}>Pocas sillas, mucha voz.</Heading>
        <Text variant="muted" className="max-w-sm">Veinte barberías deciden qué hace la IA antes de que salga.</Text>
        <Button className="mt-2">Quiero mi cupo</Button>
      </div>
    </LandingFrame>
  );
}

/** La portada de la reserva en línea de una barbería: el halo ilumina su nombre. */
export function HaloInAction() {
  return (
    <BookingFrame>
      <Halo x="50%" y="0%" size="28rem 14rem" strength={0.2} />
      <div className="relative flex flex-col items-center gap-2 px-6 pb-6 pt-10 text-center">
        <Avatar size="lg"><AvatarFallback>LE</AvatarFallback></Avatar>
        <Heading level={3}>Barbería La Esquina</Heading>
        <Text variant="caption" className="flex items-center gap-1"><ThemaIcon name="clock" size="sm" tone="muted" />Abierto hoy de 9:00 a 19:00</Text>
        <Button className="mt-3 w-full">Reservar una cita</Button>
        <Button variant="ghost" size="sm">Mis citas</Button>
      </div>
    </BookingFrame>
  );
}

const CLIENTS = [
  { initials: "JT", name: "Julián Torres", note: "Vuelve en 4 días · Fade bajo" },
  { initials: "SP", name: "Santiago Pérez", note: "Le toca hoy · Corte + barba" },
  { initials: "AG", name: "Andrés Gómez", note: "Lleva 45 días sin venir" },
] as const;

/** La cabecera del módulo de Clientes: vapor a un lado; la lista de debajo, limpia. */
export function VaporInAction() {
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-border/60 bg-background shadow-premium">
      <div className="relative isolate overflow-hidden border-b border-border/60">
        <Vapor shape="side" className="-z-10" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/70 to-transparent" />
        <div className="relative flex flex-col gap-1 p-6">
          <Heading level={3}>Clientes</Heading>
          <Text variant="muted">Quién viene, con quién y cada cuánto.</Text>
        </div>
      </div>
      <ul className="flex flex-col divide-y divide-border/60">
        {CLIENTS.map((client) => (
          <li key={client.name} className="flex items-center gap-3 px-6 py-3">
            <Avatar size="sm"><AvatarFallback>{client.initials}</AvatarFallback></Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-text-primary">{client.name}</p>
              <p className="text-xs text-text-muted">{client.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
