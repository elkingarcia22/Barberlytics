import { Enter, Reveal, Tilt } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemaIcon, type IconName } from "@/icons";
import type { DocVisual } from "../../types";
import { bornWithAtmosphere, MOLDE_ENTRY, Pin, Replay } from "./shared";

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
    <div className="h-72 w-full max-w-sm overflow-y-auto rounded-3xl border border-border/60 bg-surface p-4 shadow-premium">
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
  checks: [
    { id: "reduced", title: "Plano con reducir movimiento", detail: "Activa la preferencia: el panel no se inclina.", code: "prefers-reduced-motion: reduce" },
    { id: "touch", title: "Normal en táctil", detail: "Sin puntero fino es un div sin efecto: revísalo a 375 px.", code: "(pointer: fine)" },
    { id: "controls", title: "Sin controles dentro que se muevan", detail: "No envuelvas botones o campos sueltos: el clic se vuelve impreciso.", code: "<Tilt><Card>…</Card></Tilt>" },
    { id: "transform", title: "El hijo sin transform", detail: "Tilt escribe el transform; el hijo no debe tener uno propio.", code: '<Card className="brand-ring">' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Tilt", "Perspectiva hacia el puntero, fuera del ciclo de React.")],
};
