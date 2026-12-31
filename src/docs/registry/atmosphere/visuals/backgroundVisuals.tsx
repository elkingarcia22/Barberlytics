import * as React from "react";
import { Grain, HairBurst, HairCanvas, Halo, PoleRing, Vapor, Vignette } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { Spinner } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { AgendaRows, BookingForm, HeroTitle, LoadingRow, MetricCard, MetricPair, RuleStage } from "./ruleScenes";
import { bornWithAtmosphere, MOLDE_ENTRY, Pin, Swatch, useReplayKey } from "./shared";
import { GrainAnatomy, GrainInAction, HairBurstAnatomy, HairCanvasInAction, HaloInAction, PoleRingInAction, VaporInAction, VignetteAnatomy, VignetteInAction } from "./backgroundScenes";

/**
 * Las fichas de los fondos de la capa de atmósfera: cabello, ráfaga, grano, viñeta, halo, vapor y
 * rueda. Son fondo: aria-hidden, sin puntero y por detrás del contenido, que siempre va `relative`.
 */

/** Un titular corto encima del fondo, como en una portada. */
function Over({ title, note }: { title: string; note?: string }) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-0.5 p-3 text-center">
      <p className="font-heading text-sm font-semibold text-text-primary">{title}</p>
      {note && <p className="text-[11px] text-text-muted">{note}</p>}
    </div>
  );
}

/* ── HairCanvas ────────────────────────────────────────────────────────────────────────── */

export const hairCanvasVisual: DocVisual = {
  variants: {
    lead: "La misma lluvia de cabello con más o menos fuerza, y sobre el cromo oscuro. Toca uno.",
    items: [
      { id: "cover", label: "Portada", note: "Densidad 1: una hebra por cada 22 000 px².", code: "<HairCanvas />", render: () => <Swatch><HairCanvas /><Over title="Construido con barberos." /></Swatch> },
      { id: "closing", label: "Cierre", note: "0.7 para no repetir la portada con la misma fuerza.", code: "<HairCanvas density={0.7} />", render: () => <Swatch><HairCanvas density={0.7} /><Over title="La construimos juntos." /></Swatch> },
      { id: "chrome", label: "Sobre el cromo", note: "onChrome: las hebras de texto toman --nav-foreground.", code: "<HairCanvas onChrome />", render: () => <Swatch className="bg-surface-nav"><HairCanvas onChrome /><div className="relative flex h-full items-center justify-center"><p className="font-heading text-sm font-semibold text-nav-foreground">Barberlytics</p></div></Swatch> },
    ],
  },
  anatomy: {
    lead: "Tres capas: el contenedor recorta, el canvas cae detrás y el contenido queda delante.",
    render: () => (
      <div className="relative isolate h-[200px] w-full max-w-md overflow-hidden rounded-2xl bg-background">
        <HairCanvas />
        <Over title="Una IA que trabaja para tu barbería." note="Pocas sillas, mucha voz." />
        <Pin n={1} className="left-2 top-2" />
        <Pin n={2} className="right-6 top-10" />
        <Pin n={3} className="bottom-14 left-1/2 -translate-x-1/2" />
      </div>
    ),
    marks: [
      "El contenedor: `relative overflow-hidden`. El canvas mide a su padre.",
      "El canvas: `absolute inset-0`, aria-hidden y sin puntero; se para fuera de pantalla.",
      "El contenido, también `relative`, para quedar por delante de las hebras.",
    ],
  },
  states: {
    items: [
      { id: "moving", label: "Cayendo", note: "Con la pestaña visible y en pantalla.", render: () => <Swatch><HairCanvas /><Over title="Cohorte 01" /></Swatch> },
      { id: "reduced", label: "Reducir movimiento", note: "No se monta: queda el fondo liso y el texto igual.", render: () => <Swatch><Over title="Cohorte 01" /></Swatch> },
    ],
  },
  inAction: { lead: "La portada de la landing de Barberlytics: el cabello cae detrás del titular y el botón queda limpio delante.", render: () => <HairCanvasInAction /> },
  rules: [
    {
      title: "Detrás de titulares, no de formularios",
      bad: { note: "Las hebras cruzan los campos: cuesta leer lo que se escribe.", render: () => <RuleStage><HairCanvas /><BookingForm /></RuleStage> },
      good: { note: "El formulario va limpio; la lluvia se queda en la portada.", render: () => <RuleStage><BookingForm /></RuleStage> },
    },
    {
      title: "Una tarjeta no tiene atmósfera propia",
      bad: { note: "Lluvia dentro de la métrica: el número compite con el fondo.", render: () => <RuleStage><div className="relative grid h-full grid-cols-2 content-center gap-2 p-3"><MetricCard label="Ingresos hoy" value="$1.240.000"><HairCanvas density={3} /></MetricCard><MetricCard label="Citas" value="14" /></div></RuleStage> },
      good: { note: "Las métricas van quietas: el dato es lo que se mira.", render: () => <RuleStage><MetricPair /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "El canvas no se anuncia", detail: "Ya lleva aria-hidden; no le pongas role ni texto.", code: "<HairCanvas />" },
    { id: "reduced", title: "Sin canvas con reducir movimiento", detail: "Actívalo en el sistema y comprueba que la portada se queda quieta.", code: "prefers-reduced-motion: reduce" },
    { id: "front", title: "El contenido va delante", detail: "El hijo que sigue al canvas lleva `relative`, o las hebras le pasan por encima.", code: '<div className="relative">…</div>' },
    { id: "text", title: "Solo detrás de titulares", detail: "Nunca detrás de un formulario o un párrafo largo.", code: "<Heading level={1}>…</Heading>" },
    { id: "count", title: "Dos por página como mucho", detail: "Portada y cierre; el cierre con menos densidad.", code: "density={0.7}" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("HairCanvas", "Hebras que caen con los colores del tema; se para fuera de pantalla.")],
};

/* ── HairBurst ─────────────────────────────────────────────────────────────────────────── */

/** Dispara la ráfaga cada pocos segundos para que la tarjeta no se quede vacía. */
function BurstLoop({ scissors = false, density = 10 }: { scissors?: boolean; density?: number }) {
  const [shot, setShot] = React.useState(1);
  return (
    <Swatch>
      {scissors && <div className="absolute inset-x-0 top-0 h-7 border-b border-border" />}
      <HairBurst key={shot} scissors={scissors} density={density} cutY={scissors ? 28 : undefined} onDone={() => window.setTimeout(() => setShot((value) => value + 1), 900)} />
      <Over title="¡Cita agendada!" />
    </Swatch>
  );
}

function ConfirmScene() {
  const [confirmed, setConfirmed] = React.useState(0);
  return (
    <div className="relative isolate w-full max-w-sm overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-premium">
      <div className="flex h-14 items-center justify-center border-b border-border text-sm font-semibold text-text-primary">Barbería La Esquina</div>
      {confirmed > 0 && <HairBurst key={confirmed} scissors cutY={56} />}
      <div className="relative flex flex-col gap-3 p-5">
        <p className="text-xs text-text-muted">Santiago Pérez · sábado 20 dic</p>
        <p className="font-heading text-lg font-semibold text-text-primary">{confirmed ? "¡Listo, tu cita quedó agendada!" : "Corte + barba con Mateo"}</p>
        <p className="flex items-center gap-2 text-sm text-text-secondary"><ThemaIcon name="clock" size="sm" tone="muted" />10:30 a 11:15 · $45.000</p>
        <Button className="mt-2" onClick={() => setConfirmed((value) => value + 1)} disabled={confirmed > 0}>{confirmed ? "Agendada" : "Confirmar cita"}</Button>
        {confirmed > 0 && <button type="button" onClick={() => setConfirmed(0)} className="text-xs text-text-muted underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Volver a empezar</button>}
      </div>
    </div>
  );
}

/** Vuelve a lanzar una ráfaga ligera cada pocos segundos; con reducir movimiento no se monta. */
function BurstEvery({ density = 6, ms = 5200 }: { density?: number; ms?: number }) {
  const key = useReplayKey(ms);
  return <HairBurst key={key} density={density} />;
}

/** Un paso intermedio de la reserva en línea. */
function BookingStep() {
  return (
    <div className="relative flex h-full flex-col justify-center gap-1 p-4">
      <p className="text-xs text-text-muted">Paso 2 de 4</p>
      <p className="font-heading text-base font-semibold text-text-primary">Elegiste a Mateo</p>
      <p className="text-xs text-text-secondary">Fade bajo · 45 min · $38.000</p>
      <Button size="sm" className="mt-2 self-start">Elegir hora</Button>
    </div>
  );
}

/** La confirmación de la cita, dicha en texto. */
function Booked() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-1 p-4 text-center">
      <ThemaIcon name="check" tone="primary" />
      <p className="font-heading text-base font-semibold text-text-primary">¡Listo, tu cita quedó agendada!</p>
      <p className="text-xs text-text-muted">Sábado 20 dic · 10:30 con Mateo</p>
    </div>
  );
}

export const hairBurstVisual: DocVisual = {
  variants: {
    lead: "Lluvia desde el borde o el corte de las tijeras. Se repite sola para que la veas.",
    items: [
      { id: "rain", label: "Lluvia", note: "Sin tijeras: cae desde arriba, a todo lo ancho.", code: "<HairBurst key={id} onDone={…} />", render: () => <BurstLoop /> },
      { id: "scissors", label: "Con tijeras", note: "Seis cortes sobre la línea de cutY; el pelo sale de cada uno.", code: "<HairBurst scissors cutY={headerBottom} />", render: () => <BurstLoop scissors /> },
      { id: "light", label: "Ligera", note: "density={4}: para un contenedor pequeño.", code: "<HairBurst density={4} />", render: () => <BurstLoop density={4} /> },
    ],
  },
  states: {
    items: [
      { id: "falling", label: "Cayendo", note: "Unos 4,5 s y se apaga sola.", render: () => <BurstLoop scissors /> },
      { id: "done", label: "Terminada", note: "onDone: desmóntala; la pantalla queda limpia.", render: () => <Swatch><Over title="¡Cita agendada!" /></Swatch> },
      { id: "reduced", label: "Reducir movimiento", note: "No se monta y onDone llega enseguida.", render: () => <Swatch><Over title="¡Cita agendada!" note="Sin pelo, mismo mensaje." /></Swatch> },
    ],
  },
  inAction: { lead: "Confirmar una cita en la reserva en línea: las tijeras cortan la línea del header y cae el pelo.", hint: "Confirma la cita", render: () => <ConfirmScene /> },
  anatomy: {
    lead: "La línea del header que cortan las tijeras, el lienzo por donde cae el pelo y el logro dicho en texto. Se repite sola.",
    render: () => <HairBurstAnatomy />,
    marks: [
      "La línea de corte: el borde del header, que se pasa en `cutY`. De ahí sale el pelo.",
      "El lienzo, `absolute inset-0`, aria-hidden y sin puntero: el pelo cae por encima del contenido.",
      "El logro, en texto real: la ráfaga solo lo acompaña.",
      "Lo de debajo se sigue tocando: el lienzo no intercepta el puntero.",
    ],
  },
  rules: [
    {
      title: "Solo para un logro de verdad",
      bad: { note: "Pelo cayendo en un paso intermedio: la celebración se gasta antes de tiempo.", render: () => <RuleStage><BurstEvery /><BookingStep /></RuleStage> },
      good: { note: "Los pasos van quietos; el pelo cae solo al confirmar la cita.", render: () => <RuleStage><BookingStep /></RuleStage> },
    },
    {
      title: "El logro también se dice",
      bad: { note: "Solo pelo y un check: quien no ve la animación no sabe qué pasó.", render: () => <RuleStage><BurstEvery /><div className="relative flex h-full items-center justify-center"><ThemaIcon name="check" size="lg" tone="primary" /></div></RuleStage> },
      good: { note: "La frase dice que la cita quedó; la ráfaga la acompaña.", render: () => <RuleStage><BurstEvery /><Booked /></RuleStage> },
    },
  ],
  checks: [
    { id: "message", title: "El logro también se dice", detail: "La ráfaga es aria-hidden: el «¡Listo!» va como texto real.", code: "<Heading>¡Listo, tu cita quedó agendada!</Heading>" },
    { id: "reduced", title: "Nada con reducir movimiento", detail: "Con la preferencia activa no se monta; comprueba que el flujo sigue.", code: "onDone={() => setBurst(null)}" },
    { id: "pointer", title: "No tapa los botones", detail: "El canvas no intercepta el puntero: el botón de debajo sigue tocándose.", code: "pointer-events-none" },
    { id: "once", title: "Una vez por logro", detail: "La key es lo que se celebra, para que no se repita al volver.", code: "key={reservation.id}" },
    { id: "sound", title: "El sonido, solo con tijeras", detail: "Si el navegador no deja audio, no suena y la animación sigue.", code: "scissors sound" },
  ],
  history: [
    MOLDE_ENTRY,
    { date: "13 oct 2026", title: "Tijeras con sonido", body: "Las tijeras cruzan cortando la línea del header y el pelo sale de cada corte." },
    { date: "9 oct 2026", title: "Nace HairBurst", body: "Ráfaga de pelo de barba al crear la cita en la reserva en línea." },
  ],
};

/* ── Grain y Vignette ──────────────────────────────────────────────────────────────────── */

export const grainVisual: DocVisual = {
  variants: {
    lead: "El grano solo se nota sobre un fondo con luz. Toca uno.",
    items: [
      { id: "halo", label: "Sobre halo", note: "Donde se ve: el material sobre la luz.", code: "<Halo … />\n<Grain />", render: () => <Swatch><Halo x="20%" y="0%" size="20rem 12rem" strength={0.2} /><Grain /><Over title="Superficie con material" /></Swatch> },
      { id: "flat", label: "Fondo plano", note: "Sin luz casi no se ve: ahí sobra.", code: "<Grain />", render: () => <Swatch><Grain /><Over title="Fondo plano" /></Swatch> },
      { id: "soft", label: "Más suave", note: "className=\"opacity-30\" para una sección.", code: '<Grain className="opacity-30" />', render: () => <Swatch><Halo x="80%" y="10%" size="20rem 12rem" strength={0.2} /><Grain className="opacity-30" /><Over title="Grano al 30 %" /></Swatch> },
    ],
  },
  anatomy: {
    lead: "El grano es una capa de ruido en `soft-light`: se nota donde hay luz y desaparece en lo plano.",
    render: () => <GrainAnatomy />,
    marks: [
      "Sobre la luz del halo: ahí el ruido se mezcla y se lee como material.",
      "En el fondo plano casi no se ve: sin luz, el grano sobra.",
      "El contenido, `relative`, queda por delante y sin textura.",
    ],
  },
  inAction: { lead: "El acceso a la app: halo y grano en la página; la tarjeta del formulario queda limpia encima.", render: () => <GrainInAction /> },
  rules: [
    {
      title: "El grano es del fondo, no de la tarjeta",
      bad: { note: "Grano y luz dentro de la tarjeta: parece sucia, no un material.", render: () => <RuleStage className="p-4"><Card className="relative isolate h-full overflow-hidden"><Halo x="30%" y="0%" size="16rem 10rem" strength={0.22} /><Grain /><HeroTitle eyebrow="Cohorte 01" title="Tu barbería, con IA." /></Card></RuleStage> },
      good: { note: "El grano vive en la página; la tarjeta queda limpia encima.", render: () => <RuleStage className="p-4"><Halo x="30%" y="0%" size="16rem 10rem" strength={0.22} /><Grain /><Card className="relative h-full"><HeroTitle eyebrow="Cohorte 01" title="Tu barbería, con IA." /></Card></RuleStage> },
    },
    {
      title: "Fuera de las pantallas densas",
      bad: { note: "Textura detrás de la agenda: las filas pierden nitidez.", render: () => <RuleStage><Halo x="80%" y="0%" size="16rem 10rem" strength={0.22} /><Grain /><AgendaRows /></RuleStage> },
      good: { note: "La agenda va sobre el fondo liso: se lee de un vistazo.", render: () => <RuleStage><AgendaRows /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "No se anuncia ni se toca", detail: "aria-hidden y sin puntero: los clics llegan al contenido.", code: "<Grain />" },
    { id: "once", title: "Uno por página", detail: "Con scope=\"page\" va fijo al viewport una sola vez.", code: '<Grain scope="page" />' },
    { id: "front", title: "El contenido delante", detail: "main va `relative` para quedar encima de la textura.", code: '<main className="relative">' },
    { id: "contrast", title: "El texto pasa igual", detail: "Mide el texto tenue sobre el grano: no debe bajar de 4,5:1.", code: "AA · texto normal" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Grain", "Ruido en SVG en línea fundido con soft-light, sin coste de red.")],
};

export const vignetteVisual: DocVisual = {
  variants: {
    lead: "Sola o con el resto de la atmósfera de la landing. Cambia el modo: en claro es un velo del primario.",
    items: [
      { id: "alone", label: "Sola", note: "Los bordes se hunden; el centro respira.", code: "<Vignette />", render: () => <Swatch><Vignette /><Over title="El centro respira" /></Swatch> },
      { id: "landing", label: "Con halo y grano", note: "Las tres juntas son el fondo de una landing.", code: "<Halo … />\n<Grain />\n<Vignette />", render: () => <Swatch><Halo x="50%" y="10%" size="20rem 12rem" strength={0.18} /><Grain /><Vignette /><Over title="Fondo de landing" /></Swatch> },
    ],
  },
  anatomy: {
    lead: "Un gradiente radial: transparente en el centro y más oscuro hacia los bordes. En claro, un velo del primario.",
    render: () => <VignetteAnatomy />,
    marks: [
      "Los bordes y las esquinas, que se hunden: sombra en oscuro, velo del primario en claro.",
      "El centro, limpio hasta la mitad del radio: ahí va el titular.",
      "El contenido, `relative`, por delante de la viñeta.",
    ],
  },
  inAction: { lead: "La portada de la landing con su fondo completo: halo, grano y una sola viñeta. Cambia el modo para ver el velo en claro.", render: () => <VignetteInAction /> },
  rules: [
    {
      title: "Fuera del shell de producto",
      bad: { note: "Los bordes se hunden y la última cita queda en sombra.", render: () => <RuleStage><Vignette /><AgendaRows /></RuleStage> },
      good: { note: "La agenda, pareja de borde a borde.", render: () => <RuleStage><AgendaRows /></RuleStage> },
    },
    {
      title: "Una sola viñeta",
      bad: { note: "Página y sección con su viñeta: el centro se ve como un túnel.", render: () => <RuleStage><Vignette /><div className="absolute inset-4 overflow-hidden rounded-lg"><Vignette /><HeroTitle title="La construimos juntos." /></div></RuleStage> },
      good: { note: "Una viñeta para la página: los bordes ceden y el titular respira.", render: () => <RuleStage><Vignette /><HeroTitle title="La construimos juntos." /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "Es fondo", detail: "aria-hidden y sin puntero; no tapa botones ni enlaces del borde.", code: "<Vignette />" },
    { id: "one", title: "Una sola viñeta", detail: "No apiles la de página y la de sección.", code: '<Vignette scope="page" />' },
    { id: "edges", title: "Lo del borde se sigue leyendo", detail: "Revisa en oscuro el texto pegado a las esquinas: es donde más se hunde.", code: "AA en las esquinas" },
    { id: "product", title: "Fuera del producto", detail: "Ni sidebar ni tablas: es para portadas y landing.", code: "<section className=\"relative\">" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Vignette", "Sombra en oscuro y velo del primario en claro, una vez por página.")],
};

/* ── Halo ──────────────────────────────────────────────────────────────────────────────── */

export const haloVisual: DocVisual = {
  variants: {
    lead: "Dónde cae la luz cambia lo que ilumina. Toca uno.",
    items: [
      { id: "title", label: "Detrás del titular", note: "El valor por defecto: arriba y al centro.", code: "<Halo />", render: () => <Swatch><Halo size="16rem 9rem" /><Over title="La luz del titular" /></Swatch> },
      { id: "corner", label: "Esquina", note: "Arriba a la izquierda, como la atmósfera de página.", code: '<Halo x="12%" y="-10%" size="60rem 40rem" strength={0.16} />', render: () => <Swatch><Halo x="12%" y="-10%" size="20rem 14rem" strength={0.2} /><Over title="Página" /></Swatch> },
      { id: "floor", label: "Desde abajo", note: "Sube desde el suelo en el cierre.", code: '<Halo x="50%" y="100%" size="40rem 20rem" strength={0.22} />', render: () => <Swatch><Halo x="50%" y="100%" size="16rem 9rem" strength={0.24} /><Over title="Cierre" /></Swatch> },
      { id: "pair", label: "Dos halos", note: "Uno fuerte y otro suave: la atmósfera de una landing.", code: '<Halo x="12%" y="-10%" … />\n<Halo x="95%" y="8%" strength={0.08} />', render: () => <Swatch><Halo x="12%" y="-10%" size="18rem 12rem" strength={0.18} /><Halo x="95%" y="8%" size="14rem 9rem" strength={0.1} /><Over title="Landing" /></Swatch> },
    ],
  },
  anatomy: {
    lead: "Un gradiente radial, nada más: tres números lo colocan.",
    render: () => (
      <div className="relative isolate h-[200px] w-full max-w-md overflow-hidden rounded-2xl bg-background">
        <Halo x="35%" y="30%" size="22rem 12rem" strength={0.28} />
        <span aria-hidden className="absolute left-[35%] top-[30%] size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
        <Pin n={1} className="left-[35%] top-[30%] -translate-y-7" />
        <Pin n={2} className="right-[14%] top-[30%]" />
        <Pin n={3} className="bottom-4 left-4" />
      </div>
    ),
    marks: ["El centro: `x` y `y` sobre el contenedor relative.", "La elipse: `size`, «ancho alto», se funde en el fondo.", "La fuerza: `strength`, la opacidad del primario en el centro (menos de 0.25)."],
  },
  inAction: { lead: "La portada de la reserva en línea de una barbería: un halo suave ilumina el nombre y el botón de reservar.", render: () => <HaloInAction /> },
  rules: [
    {
      title: "Fuerza baja",
      bad: { note: "Al 60 % el halo es una mancha de color detrás del titular.", render: () => <RuleStage><Halo size="16rem 9rem" strength={0.6} /><HeroTitle eyebrow="Beta privada" title="Tu barbería, con IA." /></RuleStage> },
      good: { note: "Por debajo de 0.25 se nota por contraste, no por color.", render: () => <RuleStage><Halo size="16rem 9rem" strength={0.18} /><HeroTitle eyebrow="Beta privada" title="Tu barbería, con IA." /></RuleStage> },
    },
    {
      title: "Uno en la página, no en cada tarjeta",
      bad: { note: "Un halo por métrica: cada tarjeta brilla y ninguna destaca.", render: () => <RuleStage><div className="relative grid h-full grid-cols-2 content-center gap-2 p-3"><MetricCard label="Ingresos hoy" value="$1.240.000"><Halo y="0%" size="12rem 6rem" strength={0.3} /></MetricCard><MetricCard label="Citas" value="14"><Halo y="0%" size="12rem 6rem" strength={0.3} /></MetricCard></div></RuleStage> },
      good: { note: "Una luz suave en la esquina de la página; las tarjetas, limpias.", render: () => <RuleStage><Halo x="12%" y="-10%" size="18rem 12rem" strength={0.16} /><MetricPair /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "No se anuncia", detail: "Ya es aria-hidden; no lleva contenido.", code: "<Halo />" },
    { id: "strength", title: "Fuerza baja", detail: "Por debajo de 0.25: el halo se nota por contraste, no por color.", code: "strength={0.18}" },
    { id: "contrast", title: "El texto encima pasa AA", detail: "Mide el titular justo sobre el centro, en claro y en oscuro.", code: "AA · texto grande" },
    { id: "still", title: "Quieto", detail: "No lo animes: no hay nada que apagar con reducir movimiento.", code: "sin transition" },
  ],
  history: [MOLDE_ENTRY, { date: "24 dic 2026", title: "Luz, no mancha, en claro", body: "En claro el halo usa el primario encendido (`--color-brand-glow-hsl`); con el primario tal cual, oscuro, se leía como una sombra. En oscuro no cambia." }, bornWithAtmosphere("Halo", "Resplandor del primario en un punto; solo un gradiente, sin coste de scroll.")],
};

/* ── PoleRing ──────────────────────────────────────────────────────────────────────────── */

export const poleRingVisual: DocVisual = {
  variants: {
    lead: "La rueda detrás de lo que importa. Toca uno.",
    items: [
      { id: "behind", label: "Detrás del titular", note: "Grande y tenue; el titular cae sobre el borde.", code: '<PoleRing size="64rem" opacity={0.3} className="top-[34%]" />', render: () => <Swatch><PoleRing size={300} opacity={0.4} className="top-[34%]" /><Over title="Cohorte 01" /></Swatch> },
      { id: "center", label: "Centrada", note: "El valor por defecto, centrada en el padre.", code: "<PoleRing />", render: () => <Swatch><PoleRing size={180} /><Over title="02" /></Swatch> },
      { id: "halo", label: "Con halo", note: "El anillo dibuja; el halo ilumina.", code: '<Halo y="100%" … />\n<PoleRing size="56rem" />', render: () => <Swatch><Halo x="50%" y="100%" size="16rem 9rem" strength={0.22} /><PoleRing size={240} opacity={0.6} /><Over title="La construimos juntos." /></Swatch> },
    ],
  },
  anatomy: {
    lead: "Un anillo de ticks que gira una vuelta cada 80 s, centrado por su contenedor.",
    render: () => (
      <div className="relative isolate h-[220px] w-full max-w-md overflow-hidden rounded-2xl bg-background">
        <PoleRing size={260} opacity={0.8} />
        <Over title="Cohorte 01" />
        <Pin n={1} className="left-[22%] top-6" />
        <Pin n={2} className="left-1/2 top-[38%] -translate-x-1/2" />
        <Pin n={3} className="bottom-4 right-4" />
      </div>
    ),
    marks: ["Los ticks del primario al 28 %, girando con transform.", "El centrado vive en el contenedor: el giro pisaría cualquier otro transform.", "El padre `relative overflow-hidden` recorta lo que sobra."],
  },
  inAction: { lead: "El cierre de la landing: el halo sube desde abajo y la rueda gira despacio detrás del llamado a entrar.", render: () => <PoleRingInAction /> },
  rules: [
    {
      title: "No es un spinner",
      bad: { note: "La rueda en pequeño parece que carga, pero no dice nada.", render: () => <LoadingRow><span className="relative size-10 overflow-hidden"><PoleRing size={40} opacity={1} /></span></LoadingRow> },
      good: { note: "Para cargar está Spinner, con su texto para el lector.", render: () => <LoadingRow><Spinner label="Cargando la agenda" /></LoadingRow> },
    },
    {
      title: "La rueda se queda en la landing",
      bad: { note: "Ticks girando detrás de la agenda: distraen de las citas.", render: () => <RuleStage><PoleRing size={260} opacity={0.8} /><AgendaRows /></RuleStage> },
      good: { note: "En la agenda nada gira detrás; la rueda es de la portada.", render: () => <RuleStage><AgendaRows /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "Es fondo", detail: "aria-hidden; nadie lo oye ni lo toca.", code: "<PoleRing />" },
    { id: "reduced", title: "Quieta con reducir movimiento", detail: "Activa la preferencia y mira que el anillo deja de girar.", code: "prefers-reduced-motion: reduce" },
    { id: "clip", title: "Recortada por el padre", detail: "Casi siempre es más grande que la sección.", code: 'className="relative overflow-hidden"' },
    { id: "transform", title: "Sin transform propio", detail: "Colócala con top/left, nunca con translate.", code: 'className="top-[34%]"' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("PoleRing", "El poste visto desde arriba, una vuelta cada 80 s.")],
};

/* ── Vapor ─────────────────────────────────────────────────────────────────────────────── */

/** Pocas muestras a la vez: cada una abre un lienzo WebGL y el navegador limita cuántos hay. */
/** La portada entera, del mismo tamaño que la muestra de la app: el humo llena la caja y el título va en el centro. */
function VaporCover() {
  return (
    <div className="relative isolate flex h-80 w-full max-w-[390px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
      <Vapor shape="full" veil="soft" fade="none" className="-z-10" />
      <Heading level={2}>Barberlytics</Heading>
    </div>
  );
}

export const vaporVisual: DocVisual = {
  variants: {
    lead: "`shape` dice dónde vive el humo. Toca uno y pasa el cursor por encima.",
    items: [
      { id: "full", label: "full", note: "Toda la portada, con velo para el título.", code: '<Vapor shape="full" veil="soft" className="-z-10" />', render: () => <VaporCover /> },
      { id: "side", label: "side", note: "Cabecera: el humo sube por la derecha.", code: '<Vapor shape="side" className="-z-10" />', render: () => <Swatch className="rounded-none bg-transparent"><Vapor shape="side" className="-z-10" /><div className="relative flex h-full items-end p-3"><p className="font-heading text-sm font-semibold text-text-primary">Clientes</p></div></Swatch> },
      { id: "ceiling", label: "ceiling", note: "Fondo de pantalla: se acumula arriba (el calendario).", code: "<AdminShell config={{ backdrop: \"ceiling\" }} />", render: () => <Swatch className="rounded-none bg-transparent"><Vapor shape="ceiling" className="-z-10" /><Over title="Agenda de hoy" /></Swatch> },
      { id: "halo", label: "halo", note: "Fondo de pantalla: solo alrededor del cursor.", code: "<AdminShell config={{ backdrop: \"halo\" }} />", render: () => <Swatch className="rounded-none bg-transparent"><Vapor shape="halo" className="-z-10" /><Over title="Mueve el cursor" /></Swatch> },
    ],
  },
  anatomy: {
    lead: "El shader pinta detrás; el contenedor aísla la capa y el contenido queda limpio delante.",
    render: () => (
      <div className="relative isolate h-[220px] w-full max-w-md">
        <Vapor shape="side" className="-z-10" />
        <div className="relative flex h-full flex-col justify-end gap-1 p-5">
          <Heading level={4}>Clientes</Heading>
          <Text variant="muted">Quién viene, con quién y cada cuánto.</Text>
        </div>
        <Pin n={1} className="left-2 top-2" />
        <Pin n={2} className="right-8 top-12" />
        <Pin n={3} className="left-1/3 top-16" />
        <Pin n={4} className="bottom-16 left-5" />
      </div>
    ),
    marks: [
      "El contenedor `relative isolate`, sin borde ni fondo: el -z-10 no se escapa de él y no se ve la caja.",
      "El lienzo WebGL con `-z-10`; se para fuera de pantalla.",
      "La orilla se deshace en jirones y se mezcla con la página; la zona del título queda limpia.",
      "El contenido, con sus colores de siempre: el vidrio se aplica solo.",
    ],
  },
  inAction: { lead: "La cabecera del módulo de Clientes: el vapor sube por la derecha y la lista de debajo va limpia.", hint: "Pasa el cursor por la cabecera", render: () => <VaporInAction /> },
  rules: [
    {
      title: "Nunca detrás de tablas",
      bad: { note: "El humo pasa por las filas: compite con los datos.", render: () => <RuleStage className="rounded-none border-0 bg-transparent"><Vapor shape="full" className="-z-10" /><AgendaRows /></RuleStage> },
      good: { note: "La agenda limpia; el vapor, si va, es fondo discreto de la pantalla.", render: () => <RuleStage><AgendaRows /></RuleStage> },
    },
    {
      title: "Velo bajo el texto",
      bad: { note: "Sin velo, el humo pasa por el titular y el contraste baila.", render: () => <RuleStage className="rounded-none border-0 bg-transparent"><Vapor shape="full" className="-z-10" /><HeroTitle eyebrow="Barberlytics" title="Pocas sillas, mucha voz." /></RuleStage> },
      good: { note: "Con veil=\"soft\" el titular queda en zona limpia.", render: () => <RuleStage className="rounded-none border-0 bg-transparent"><Vapor shape="full" veil="soft" className="-z-10" /><HeroTitle eyebrow="Barberlytics" title="Pocas sillas, mucha voz." /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "No se anuncia ni roba clics", detail: "El lienzo es fondo; los botones de encima se siguen tocando.", code: 'className="-z-10"' },
    { id: "reduced", title: "Un cuadro quieto con reducir movimiento", detail: "Actívalo y comprueba que el humo no se mueve ni sigue al cursor.", code: "prefers-reduced-motion: reduce" },
    { id: "veil", title: "Velo bajo el texto", detail: "El contraste cambia mientras el humo se mueve: deja el título en zona limpia.", code: 'veil="soft"' },
    { id: "once", title: "Una vez por pantalla", detail: "En la cabecera o de fondo, no las dos; nunca dentro de tarjetas.", code: "<AdminShell config={{ backdrop: \"halo\" }} />" },
    { id: "fallback", title: "Sin WebGL, el gradiente", detail: "Si el navegador no tiene WebGL queda el gradiente del tema: revísalo.", code: "failed → gradiente" },
  ],
  history: [MOLDE_ENTRY, { date: "24 dic 2026", title: "Humo más vivo en claro", body: "En claro, el humo sube la luz del color de marca y deja huecos entre los jirones; antes salía beige. En oscuro no cambia." }, { date: "23 dic 2026", title: "El humo se dispersa, sin recuadro", body: "`fade=\"edges\"` es el valor por defecto: el humo se deshace en jirones antes del borde y se mezcla con lo que haya detrás.", breaking: "Si lo usas de fondo a pantalla completa, añade `fade=\"none\"`. En lo demás, quita el borde, el fondo y el `overflow-hidden` del contenedor." }, { date: "15 dic 2026", title: "Nace Vapor", body: "Vapor de fondo y vidrio en toda la app; los fondos de módulo quedan guardados." }],
};
