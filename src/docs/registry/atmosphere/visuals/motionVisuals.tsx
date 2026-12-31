import { Enter, Reveal, Tilt } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemaIcon, type IconName } from "@/icons";
import type { DocVisual } from "../../types";
import { AGENDA } from "./ruleScenes";
import { bornWithAtmosphere, MOLDE_ENTRY, Pin, Replay } from "./shared";
import { RevealAnatomy, TiltAnatomy } from "./brandScenes";
import { EnterInAction } from "./craftScenes";

/**
 * Las fichas de la aparición: Reveal (al entrar en pantalla), Enter (al cargar) y Tilt (hacia el
 * puntero). Envuelven contenido real: el foco y el lector de pantalla pasan por dentro sin cambios.
 */

const SERVICES = [
  { title: "Corte clásico", body: "Tijera y máquina, 30 min · $30.000" },
  { title: "Fade bajo", body: "Degradado desde la piel, 45 min · $38.000" },
  { title: "Barba perfilada", body: "Toalla caliente y navaja, 30 min · $25.000" },
  { title: "Corte + barba", body: "El combo de siempre, 60 min · $55.000" },
  { title: "Corte de niño", body: "Hasta 12 años, 30 min · $25.000" },
  { title: "Afeitado clásico", body: "Navaja y bálsamo, 40 min · $32.000" },
] as const;

/* ── Reveal ────────────────────────────────────────────────────────────────────────────── */

function MiniCard({ title, body }: { title: string; body: string }) {
  return (
    <Card className="px-3 py-2">
      <p className="text-xs font-semibold text-text-primary">{title}</p>
      <p className="text-[11px] text-text-muted">{body}</p>
    </Card>
  );
}

function ServicesScroll() {
  return (
    <div tabIndex={0} className="h-72 w-full max-w-sm overflow-y-auto rounded-3xl border border-border/60 bg-surface p-4 shadow-premium">
      <Heading level={5}>Servicios de La Esquina</Heading>
      <Text variant="caption" className="mb-40">Baja: cada servicio aparece al entrar.</Text>
      <ul className="flex flex-col gap-2">
        {SERVICES.map((service) => (
          <Reveal key={service.title} as="li">
            <MiniCard title={service.title} body={service.body} />
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

const HEADLINE = "La construimos juntos.";

/** Cuatro servicios en rejilla que entran con `step` ms entre uno y otro. */
function ServiceGrid({ step }: { step: number }) {
  return (
    <Replay ms={4000}>
      <ul className="grid w-[240px] grid-cols-2 gap-2">
        {SERVICES.slice(0, 4).map((service, index) => <Reveal key={service.title} as="li" delay={index * step}><MiniCard title={service.title} body={service.body.split(", ")[1] ?? service.body} /></Reveal>)}
      </ul>
    </Replay>
  );
}

export const revealVisual: DocVisual = {
  variants: {
    lead: "Envuelve bloques, filas o tarjetas. Se repite para que veas la entrada.",
    items: [
      { id: "block", label: "Bloque", note: "El contenido de una sección, una vez.", code: "<Reveal>…</Reveal>", render: () => <Replay ms={3500}><Reveal className="text-center"><p className="font-heading text-base font-semibold text-text-primary">La construimos juntos.</p><p className="text-xs text-text-muted">Entra al canal y preséntate.</p></Reveal></Replay> },
      { id: "grid", label: "Rejilla escalonada", note: "delay de 90 ms entre tarjetas de una misma rejilla.", code: "<Reveal as=\"li\" delay={index * 90}>…</Reveal>", render: () => <Replay ms={3500}><ul className="grid w-[220px] grid-cols-2 gap-2">{SERVICES.slice(0, 4).map((service, index) => <Reveal key={service.title} as="li" delay={index * 90}><MiniCard title={service.title} body="30–60 min" /></Reveal>)}</ul></Replay> },
      { id: "article", label: "Como article", note: "as=\"article\" cuando el bloque es una pieza propia.", code: '<Reveal as="article">…</Reveal>', render: () => <Replay ms={3500}><Reveal as="article" className="w-[200px]"><MiniCard title="Corte + barba" body="El combo de siempre" /></Reveal></Replay> },
    ],
  },
  inAction: { lead: "Bajar por los servicios: cada uno entra cuando llega a la vista, una sola vez.", hint: "Haz scroll dentro de la lista", render: () => <ServicesScroll /> },
  keyboard: [{ key: "Tab", does: "entra en lo que envuelve como si no estuviera: Reveal no añade paradas de foco" }],
  anatomy: {
    lead: "Cada tarjeta de la rejilla en su propio Reveal, con el retardo sumando de 90 en 90. Se repite.",
    render: () => <RevealAnatomy />,
    marks: [
      "El primero, `as=\"li\"` y sin retardo: sube 14 px y aparece, solo con transform y opacidad.",
      "El segundo, a 90 ms: el escalón dentro de una misma rejilla.",
      "El tercero, a 180 ms: la rejilla entera en su sitio en menos de medio segundo.",
    ],
  },
  rules: [
    {
      title: "Bloques, no palabras",
      bad: { note: "Cada palabra entra por su lado: el titular tarda en leerse entero.", render: () => <Replay ms={3500}><p className="w-[240px] text-center font-heading text-lg font-semibold text-text-primary">{HEADLINE.split(" ").map((word, index) => <Reveal key={word} delay={index * 160} className="mr-1.5 inline-block">{word}</Reveal>)}</p></Replay> },
      good: { note: "El bloque entra de una vez y se lee de un golpe.", render: () => <Replay ms={3500}><Reveal className="w-[240px] text-center"><p className="font-heading text-lg font-semibold text-text-primary">{HEADLINE}</p></Reveal></Replay> },
    },
    {
      title: "Escalona en pasos cortos",
      bad: { note: "450 ms entre tarjetas: la última llega cuando ya te fuiste.", render: () => <ServiceGrid step={450} /> },
      good: { note: "90 ms entre tarjetas de la misma rejilla: se siente, no se espera.", render: () => <ServiceGrid step={90} /> },
    },
  ],
  checks: [
    { id: "reduced", title: "Sin transición con reducir movimiento", detail: "Activa la preferencia: el contenido aparece de golpe.", code: "prefers-reduced-motion: reduce" },
    { id: "fold", title: "Solo bajo el pliegue", detail: "El titular de portada no espera a un observador: ahí va Enter.", code: "<Enter><Heading level={1} /></Enter>" },
    { id: "markup", title: "No rompe el marcado", detail: "Dentro de una lista, as=\"li\".", code: '<ul><Reveal as="li">…</Reveal></ul>' },
    { id: "nest", title: "Sin anidar", detail: "Un Reveal dentro de otro se revela dos veces.", code: "<Reveal>…</Reveal>" },
    { id: "focus", title: "El foco nunca cae en algo invisible", detail: "Tabula rápido hacia abajo: lo que recibe foco ya se ve.", code: "opacity → 1 al entrar" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Reveal", "Aparición al entrar en pantalla con un IntersectionObserver por elemento.")],
};

/* ── Enter ─────────────────────────────────────────────────────────────────────────────── */

function HeroEnter({ step }: { step: number }) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <Enter><p className="text-[10px] uppercase tracking-wide text-text-muted">Beta privada</p></Enter>
      <Enter delay={step}><p className="font-heading text-base font-semibold text-text-primary">Tu barbería, con IA.</p></Enter>
      <Enter delay={step * 2}><Button size="sm">Entrar</Button></Enter>
    </div>
  );
}

/** La agenda del día; con `enter`, cada fila entra escalonada. */
function AgendaList({ enter = false }: { enter?: boolean }) {
  return (
    <Card className="flex w-[260px] flex-col gap-1 p-3">
      <p className="text-xs font-semibold text-text-primary">Agenda de hoy</p>
      {AGENDA.map((row, index) => {
        const line = <p className="flex gap-2 text-xs"><span className="w-9 tabular-nums text-text-muted">{row.time}</span><span className="text-text-primary">{row.client}</span></p>;
        return enter ? <Enter key={row.time} delay={index * 200}>{line}</Enter> : <div key={row.time}>{line}</div>;
      })}
    </Card>
  );
}

export const enterVisual: DocVisual = {
  variants: {
    lead: "Un bloque solo o la portada escalonada. Se repite para que veas la entrada.",
    items: [
      { id: "single", label: "Un bloque", note: "Sin delay: entra al cargar.", code: "<Enter>…</Enter>", render: () => <Replay ms={3000}><Enter><p className="font-heading text-base font-semibold text-text-primary">Pocas sillas, mucha voz.</p></Enter></Replay> },
      { id: "step60", label: "Escalonado 60 ms", note: "La portada: eyebrow, titular y botón.", code: "<Enter delay={60}>…</Enter>", render: () => <Replay ms={3000}><HeroEnter step={60} /></Replay> },
      { id: "step120", label: "Escalonado 120 ms", note: "Más pausa entre bloques; el total sigue bajo 600 ms.", code: "<Enter delay={120}>…</Enter>", render: () => <Replay ms={3000}><HeroEnter step={120} /></Replay> },
    ],
  },
  anatomy: {
    lead: "Cada bloque de la portada en su propio Enter, con el retardo sumando de 60 en 60.",
    render: () => (
      <Replay ms={3200}>
        <div className="relative flex flex-col items-center gap-3 px-10 text-center">
          <Enter><Text variant="caption">Beta privada · Solo por invitación</Text></Enter>
          <Enter delay={60}><Heading level={3}>Una IA que trabaja para tu barbería.</Heading></Enter>
          <Enter delay={120}><Text variant="lead">Pocas sillas, mucha voz.</Text></Enter>
          <Enter delay={180}><Button>Entrar al canal privado</Button></Enter>
          <Pin n={1} className="left-0 top-0" />
          <Pin n={2} className="left-0 top-9" />
          <Pin n={3} className="bottom-12 left-0" />
          <Pin n={4} className="bottom-2 left-0" />
        </div>
      </Replay>
    ),
    marks: ["El eyebrow, sin retardo.", "El titular a 60 ms: es el LCP y se pinta aunque no haya JavaScript.", "El párrafo a 120 ms.", "Los botones a 180 ms; todo en su sitio antes de 600 ms."],
  },
  keyboard: [{ key: "Tab", does: "llega al botón de dentro aunque la entrada no haya terminado: Enter no añade paradas de foco" }],
  inAction: { lead: "La portada de la landing al abrirse: eyebrow, titular, párrafo y botón entran escalonados, una vez.", hint: "Recarga la portada", render: () => <EnterInAction /> },
  rules: [
    {
      title: "Pasos cortos",
      bad: { note: "450 ms entre bloques: el botón llega casi un segundo tarde.", render: () => <Replay ms={3000}><HeroEnter step={450} /></Replay> },
      good: { note: "60 ms entre bloques: la portada está en su sitio antes de 600 ms.", render: () => <Replay ms={3000}><HeroEnter step={60} /></Replay> },
    },
    {
      title: "Solo en la portada",
      bad: { note: "La agenda entra fila a fila en cada visita: es esperar cada vez.", render: () => <Replay ms={3000}><AgendaList enter /></Replay> },
      good: { note: "Las pantallas de trabajo aparecen de una; Enter es para la portada.", render: () => <AgendaList /> },
    },
  ],
  checks: [
    { id: "visible", title: "Termina visible sin JavaScript", detail: "Es CSS: desactiva el JS y comprueba que la portada se pinta.", code: "<Enter>…</Enter>" },
    { id: "reduced", title: "Quieto con reducir movimiento", detail: "Activa la preferencia: todo aparece sin desplazamiento.", code: "prefers-reduced-motion: reduce" },
    { id: "short", title: "Pasos cortos", detail: "La portada entera en su sitio antes de 600 ms.", code: "delay={index * 60}" },
    { id: "fold", title: "Solo sobre el pliegue", detail: "Bajo el pliegue va Reveal; nunca los dos en el mismo bloque.", code: "<Reveal>…</Reveal>" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Enter", "Entrada de portada en CSS, que no espera al JavaScript.")],
};

/* ── Tilt ──────────────────────────────────────────────────────────────────────────────── */

const SHORTCUTS: readonly { icon: IconName; title: string; body: string }[] = [
  { icon: "appointment", title: "Agenda", body: "14 citas, 3 huecos" },
  { icon: "cashRegister", title: "Caja", body: "$1.240.000 hoy" },
  { icon: "loyalClients", title: "Clientes", body: "5 por volver" },
];

function ShortcutCard({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <Card className="brand-ring panel-sheen flex flex-col gap-2 p-4">
      <ThemaIcon name={icon} tone="primary" />
      <p className="text-sm font-semibold text-text-primary">{title}</p>
      <p className="text-xs text-text-muted">{body}</p>
    </Card>
  );
}

/** El momento en que el cursor está en la esquina: así se ve el tilt congelado en la ficha. */
const TILTED = { transform: "perspective(1100px) rotateX(-4deg) rotateY(6deg)" } as const;
const TILTED_OTHER = { transform: "perspective(1100px) rotateX(3deg) rotateY(-6deg)" } as const;
const TILTED_SOFT = { transform: "perspective(1100px) rotateX(-1.2deg) rotateY(1.5deg)" } as const;

function CheckoutControls() {
  return (
    <div className="flex flex-col gap-2">
      <Input aria-label="Propina" defaultValue="$5.000" className="h-8" />
      <Button size="sm">Cobrar $55.000</Button>
    </div>
  );
}

function PanelCard() {
  return (
    <Card className="brand-ring panel-sheen p-4">
      <p className="text-sm font-semibold text-text-primary">Lo que hace la IA</p>
      <p className="text-xs text-text-muted">Llena los huecos de la agenda y avisa qué cliente se va.</p>
    </Card>
  );
}

export const tiltVisual: DocVisual = {
  variants: {
    lead: "A más superficie, menos grados. Pasa el cursor por encima.",
    items: [
      { id: "card", label: "Card de rejilla", note: "6° por defecto, para piezas pequeñas.", code: "<Tilt><Card>…</Card></Tilt>", render: () => <Tilt className="w-[170px]"><ShortcutCard {...SHORTCUTS[0]} /></Tilt> },
      { id: "panel", label: "Panel", note: "maxDegrees={2.5} para un panel de sección.", code: "<Tilt maxDegrees={2.5}>…</Tilt>", render: () => <Tilt maxDegrees={2.5} className="w-[220px]"><Card className="brand-ring panel-sheen p-4"><p className="text-sm font-semibold text-text-primary">Lo que hace la IA</p><p className="text-xs text-text-muted">Llena los huecos y avisa qué cliente se va.</p></Card></Tilt> },
    ],
  },
  inAction: {
    lead: "Los atajos del inicio: cada tarjeta se inclina hacia el cursor y vuelve al salir.",
    hint: "Pasa el cursor por las tarjetas",
    render: () => <div className="grid w-full max-w-lg grid-cols-3 gap-3">{SHORTCUTS.map((item) => <Tilt key={item.title}><ShortcutCard {...item} /></Tilt>)}</div>,
  },
  anatomy: {
    lead: "Un envoltorio que escribe la perspectiva hacia el puntero; la tarjeta de dentro no cambia.",
    render: () => <TiltAnatomy />,
    marks: [
      "La esquina que sube hacia el puntero: hasta `maxDegrees` (6°) en cada eje.",
      "El contenido va dentro tal cual: el foco, los clics y el lector no notan nada.",
      "El puntero: solo con puntero fino; en táctil la tarjeta queda plana.",
    ],
  },
  rules: [
    {
      title: "No en controles",
      bad: { note: "El campo y el botón se inclinan bajo el cursor: el clic se vuelve impreciso.", render: () => <Tilt style={TILTED} className="w-[240px]"><CheckoutControls /></Tilt> },
      good: { note: "Los controles van planos; la inclinación es para tarjetas de atajo.", render: () => <div className="w-[240px]"><CheckoutControls /></div> },
    },
    {
      title: "No en listas largas",
      bad: { note: "Una fila inclinada por cita: la lista entera se tambalea.", render: () => <div className="flex w-[240px] flex-col gap-1.5">{AGENDA.slice(0, 3).map((row, index) => <Tilt key={row.time} style={index % 2 ? TILTED : TILTED_OTHER}><Card className="px-3 py-2 text-xs text-text-primary">{row.time} · {row.client}</Card></Tilt>)}</div> },
      good: { note: "La lista va quieta; el tilt queda para pocas tarjetas en rejilla.", render: () => <div className="flex w-[240px] flex-col gap-1.5">{AGENDA.slice(0, 3).map((row) => <Card key={row.time} className="px-3 py-2 text-xs text-text-primary">{row.time} · {row.client}</Card>)}</div> },
    },
    {
      title: "Menos grados en piezas grandes",
      bad: { note: "6° en un panel ancho: se ve como si se cayera.", render: () => <Tilt style={TILTED} className="w-[260px]"><PanelCard /></Tilt> },
      good: { note: "maxDegrees={2.5}: el panel apenas responde.", render: () => <Tilt maxDegrees={2.5} style={TILTED_SOFT} className="w-[260px]"><PanelCard /></Tilt> },
    },
  ],
  checks: [
    { id: "reduced", title: "Plano con reducir movimiento", detail: "Activa la preferencia: el panel no se inclina.", code: "prefers-reduced-motion: reduce" },
    { id: "touch", title: "Normal en táctil", detail: "Sin puntero fino es un div sin efecto: revísalo a 375 px.", code: "(pointer: fine)" },
    { id: "controls", title: "Sin controles dentro que se muevan", detail: "No envuelvas botones o campos sueltos: el clic se vuelve impreciso.", code: "<Tilt><Card>…</Card></Tilt>" },
    { id: "transform", title: "El hijo sin transform", detail: "Tilt escribe el transform; el hijo no debe tener uno propio.", code: '<Card className="brand-ring">' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Tilt", "Perspectiva hacia el puntero, fuera del ciclo de React.")],
};
