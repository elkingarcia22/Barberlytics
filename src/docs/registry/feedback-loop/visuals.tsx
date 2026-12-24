import * as React from "react";
import { FEEDBACK_LAUNCHER_TARGET, FeedbackCampaign, FeedbackDialog, FeedbackLauncher, GuidedTour, campaignKey, type FeedbackCampaignConfig, type FeedbackDialogProps, type FeedbackValues, type TourStep } from "@/components/feedback-loop";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Heading, Text } from "@/components/typography";
import { ThemaIcon, type IconName } from "@/icons";
import type { DocVisual } from "../types";
import { MOLD_HISTORY, Pinned } from "../ai/visuals/kit";
import { CampaignScene, DialogScene, TourScene } from "./scenes";

/**
 * Los bloques visuales del circuito de feedback (FeedbackLauncher, FeedbackDialog, GuidedTour y
 * FeedbackCampaign). Los que son overlays se muestran con su botón: se abren al tocarlo.
 */

const SECTIONS = [
  { value: "agenda", label: "Calendario y agenda" },
  { value: "cobro", label: "Cobro" },
  { value: "falta", label: "Algo que falta" },
];

/** Tarda un poco y acierta, o falla si el comentario dice «error». */
const fakeSubmit = (values: FeedbackValues) =>
  new Promise<void>((resolve, reject) =>
    window.setTimeout(() => (values.comment.toLowerCase().includes("error") ? reject(new Error("No se pudo enviar. Inténtalo de nuevo.")) : resolve()), 700)
  );
const failingSubmit = () => new Promise<void>((_, reject) => window.setTimeout(() => reject(new Error("Sin conexión: tu comentario sigue aquí.")), 700));

/* ── FeedbackLauncher ──────────────────────────────────────────────────────────────────── */

/** En la doc se saca del flujo fijo: `static` lo deja dentro de la tarjeta. */
const STATIC = "relative inset-auto md:inset-auto";

function LauncherScene() {
  const [used, setUsed] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  return (
    <div className="relative h-[300px] w-full max-w-md overflow-hidden rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Calendario nuevo</p>
      <p className="mt-1 text-xs text-text-muted">El botón acompaña todas las páginas mientras dure la campaña.</p>
      <div className="mt-4 flex flex-col gap-1.5">
        {["9:00 · Santiago Pérez", "9:45 · Andrés Gómez", "10:30 · Julián Torres"].map((row) => (
          <div key={row} className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-text-secondary">{row}</div>
        ))}
      </div>
      <FeedbackLauncher
        className="absolute bottom-4 right-4 md:bottom-4 md:right-4"
        collapsed={used}
        highlight={!used}
        expanded={open}
        onClick={() => {
          setOpen(true);
          setUsed(true);
        }}
      />
      <FeedbackDialog open={open} onOpenChange={setOpen} context="Calendario" onSubmit={fakeSubmit} />
      {used && <button type="button" onClick={() => setUsed(false)} className="absolute bottom-6 left-5 text-xs text-text-muted underline-offset-4 hover:underline">Empezar como nuevo</button>}
    </div>
  );
}

export const feedbackLauncherVisual: DocVisual = {
  variants: {
    lead: "La pastilla la primera vez, el círculo después. Toca una.",
    items: [
      { id: "pill", label: "Pastilla", note: "Con texto mientras nadie lo ha abierto.", code: "<FeedbackLauncher onClick={abrir} />", render: () => <FeedbackLauncher className={STATIC} /> },
      { id: "highlight", label: "Con pulso", note: "highlight: una campaña que todavía no tiene tu opinión.", code: "<FeedbackLauncher highlight onClick={abrir} />", render: () => <FeedbackLauncher className={STATIC} highlight /> },
      { id: "collapsed", label: "Contraído", note: "collapsed: ya lo usaste, solo el icono.", code: "<FeedbackLauncher collapsed onClick={abrir} />", render: () => <FeedbackLauncher className={STATIC} collapsed /> },
      { id: "label", label: "Texto propio", note: "label cambia el texto y el nombre accesible.", code: '<FeedbackLauncher label="Opina" />', render: () => <FeedbackLauncher className={STATIC} label="Opina" /> },
    ],
  },
  anatomy: {
    lead: "Un botón fijo en la esquina, por encima del contenido (z-rail).",
    render: () => (
      <Pinned pins={["-top-3 -left-3", "-top-3 left-4", "-top-3 right-6"]}>
        <FeedbackLauncher className={STATIC} highlight />
      </Pinned>
    ),
    marks: ["El pulso (`highlight`): se apaga con «reducir movimiento».", "El icono de comentarios.", "El texto (`label`), que desaparece con collapsed."],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "new", label: "Nuevo", note: "Pastilla con pulso.", render: () => <FeedbackLauncher className={STATIC} highlight /> },
      { id: "focus", label: "Foco", note: "El anillo con su separación del fondo.", render: () => <FeedbackLauncher className={`${STATIC} ring-2 ring-ring ring-offset-2 ring-offset-background`} /> },
      { id: "used", label: "Ya usado", note: "Círculo sin pulso, con aria-label y title.", render: () => <FeedbackLauncher className={STATIC} collapsed /> },
      { id: "expanded", label: "Panel abierto", note: "expanded pone aria-expanded: se ve igual, se anuncia distinto.", render: () => <FeedbackLauncher className={STATIC} collapsed expanded /> },
    ],
  },
  inAction: { lead: "En la esquina de la pantalla: el primer toque abre el diálogo y el botón se contrae.", hint: "Pulsa «Comentarios»", render: () => <LauncherScene /> },
  keyboard: [
    { key: "Tab", does: "llega al botón (vive en el marco, al final del orden)" },
    { key: "Enter / Espacio", does: "abre el diálogo de comentarios" },
  ],
  checks: [
    { id: "once", title: "Una vez, en el layout", detail: "Se monta en el marco para todas las páginas, no dentro de una pantalla.", code: "<AdminShell>…<FeedbackLauncher /></AdminShell>" },
    { id: "name", title: "Contraído con nombre", detail: "collapsed pasa label a aria-label y title: no lo dejes vacío.", code: 'label="Comentarios"' },
    { id: "expanded", title: "Dice si está abierto", detail: "Pasa expanded con el estado del diálogo.", code: "expanded={open}" },
    { id: "fab", title: "No pisa el ActionFab", detail: "En el celular sube a bottom-24: revísalo a 375 px.", code: "bottom-24 md:bottom-6" },
    { id: "tour", title: "Señalable", detail: "data-tour para que el recorrido lo resalte.", code: 'data-tour="feedback-launcher"' },
  ],
  rules: [
    {
      title: "Uno solo, en el marco",
      bad: { note: "Dentro del contenido compite con «Crear cita»: dos llamadas iguales.", render: () => <LauncherFrame inside /> },
      good: { note: "En la esquina del marco: la pantalla conserva su único botón principal.", render: () => <LauncherFrame /> },
    },
    {
      title: "No le cambies el color",
      bad: { note: "En gris se pierde contra el fondo y el icono deja de verse.", render: () => <LauncherFrame tone="muted" /> },
      good: { note: "El primario de siempre: es la llamada de la campaña.", render: () => <LauncherFrame /> },
    },
    {
      title: "La pastilla, solo la primera vez",
      bad: { note: "Semanas después sigue latiendo con texto: se vuelve ruido.", render: () => <LauncherFrame used={false} /> },
      good: { note: "Ya lo abrió: se contrae a un círculo que no tapa nada.", render: () => <LauncherFrame used /> },
    },
  ],
  history: [MOLD_HISTORY, { date: "30 sep 2026", title: "Nace FeedbackLauncher", body: "El botón flotante de las campañas de comentarios." }],
};

/* ── FeedbackDialog ────────────────────────────────────────────────────────────────────── */

function DialogTrigger({ label = "Enviar comentario", ...props }: Partial<Omit<FeedbackDialogProps, "open" | "onOpenChange">> & { label?: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>{label}</Button>
      <FeedbackDialog open={open} onOpenChange={setOpen} onSubmit={fakeSubmit} {...props} />
    </>
  );
}

const ENGLISH = { title: "Send feedback", description: "Tell us what works and what we can improve.", cancel: "Cancel", submit: "Send feedback", comment: "Comment" };

export const feedbackDialogVisual: DocVisual = {
  variants: {
    lead: "Es un modal: aquí se ve su botón; ábrelo de verdad en Casos o en Anatomía. Toca uno.",
    items: [
      { id: "plain", label: "Sencillo", note: "Tipo y comentario; sin secciones no se pregunta.", code: "<FeedbackDialog open={open} onOpenChange={setOpen} onSubmit={enviar} />", render: () => <DialogTrigger /> },
      { id: "sections", label: "Con secciones", note: "sections: qué parte se evalúa.", code: "<FeedbackDialog sections={secciones} … />", render: () => <DialogTrigger sections={SECTIONS} label="Opinar del calendario" /> },
      { id: "context", label: "Con la página", note: "context viaja con el comentario salvo que se desmarque.", code: '<FeedbackDialog context="Calendario" … />', render: () => <DialogTrigger context="Calendario" /> },
      { id: "labels", label: "Otros textos", note: "labels traduce o ajusta el tono.", code: '<FeedbackDialog labels={{ title: "Send feedback", … }} … />', render: () => <DialogTrigger labels={ENGLISH} label="Send feedback" /> },
    ],
  },
  anatomy: {
    lead: "Sus partes, de arriba abajo. Para verlo de verdad, ábrelo en Tipos.",
    render: () => <DialogAnatomyStill />,
    marks: ["El tipo: mejora, error o idea; cambia la pista del comentario.", "La sección (`sections`), si hay más de una.", "El comentario, con contador entre minLength y maxLength.", "Lo que se ve: recortar un área, grabar video o subir imágenes.", "La página (`context`), «Pueden contactarme» y Enviar."],
  },
  cases: {
    lead: "Las puertas que abren el mismo diálogo.",
    items: [
      { id: "menu", label: "Desde el menú lateral", note: "El botón de comentarios de la barra, con la página actual.", code: '<FeedbackDialog context={currentPage} … />', render: () => <DialogTrigger context="Clientes" label="Enviar comentario" /> },
      { id: "campaign", label: "Desde una campaña", note: "Con las secciones de lo que se lanzó.", code: "<FeedbackCampaign campaign={campana} … />", render: () => <DialogTrigger sections={SECTIONS} label="Opinar del rediseño" /> },
      { id: "failure", label: "Si el envío falla", note: "onSubmit rechaza: el texto y los adjuntos se quedan con el mensaje.", code: 'onSubmit={async (v) => { await api.post("/feedback", v) }}', render: () => <DialogTrigger onSubmit={failingSubmit} label="Probar un fallo" /> },
    ],
  },
  inAction: { lead: "En la agenda del sábado: un barbero ve algo raro al cobrar y lo cuenta sin salir del calendario; el diálogo ya sabe dónde está.", hint: "Pulsa «Comentarios»", render: () => <DialogScene /> },
  keyboard: [
    { key: "Escape", does: "cierra el diálogo" },
    { key: "Tab", does: "recorre tipo, sección, comentario, adjuntos y botones (sin salir del diálogo)" },
    { key: "Flechas", does: "cambian el tipo dentro del grupo de tipos" },
    { key: "Enter", does: "en Enviar, manda el comentario" },
  ],
  checks: [
    { id: "errors", title: "Errores en lenguaje de persona", detail: "Lo que lanza onSubmit se enseña tal cual: tradúcelo antes.", code: 'throw new Error("Sin conexión: tu comentario sigue aquí.")' },
    { id: "keep", title: "Nada se pierde", detail: "Si falla, texto y adjuntos se quedan para intentarlo de nuevo.", code: "onSubmit={enviar}" },
    { id: "context", title: "La página no se pide", detail: "context ya la dice; no añadas un campo para eso.", code: 'context="Calendario"' },
    { id: "one", title: "Un solo diálogo", detail: "El mismo desde el menú, la campaña o la ayuda.", code: "<FeedbackDialog />" },
    { id: "sections", title: "Pocas secciones", detail: "De cinco a siete, con una para «algo que falta».", code: 'sections={[…, { value: "falta", label: "Algo que falta" }]}' },
  ],
  rules: [
    {
      title: "La página no se pide",
      bad: { note: "Un campo para escribir la página que la app ya conoce.", render: () => <DialogStill askPage /> },
      good: { note: "context la manda sola; la persona solo decide si la incluye.", render: () => <DialogStill /> },
    },
    {
      title: "Errores en lenguaje de persona",
      bad: { note: "«Error 500» asusta y no dice si el comentario se perdió.", render: () => <DialogStill error="Error 500: Internal Server Error" /> },
      good: { note: "Qué pasó y que el texto sigue ahí para intentarlo de nuevo.", render: () => <DialogStill error="Sin conexión: tu comentario sigue aquí." /> },
    },
  ],
  history: [{ date: "22 dic 2026", title: "En pantalla chica, una hoja con un solo botón", body: "El pie va en una línea y sube con el teclado." }, MOLD_HISTORY, { date: "3 oct 2026", title: "Nace FeedbackDialog", body: "Un solo diálogo para el menú lateral y las campañas, con captura y video." }],
};

/* ── GuidedTour ────────────────────────────────────────────────────────────────────────── */

function TourTrigger({ steps, targets = [], label = "Lanzar el recorrido" }: { steps: TourStep[]; targets?: readonly { id: string; label: string }[]; label?: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      {targets.length > 0 && (
        <div className="flex gap-2">
          {targets.map((target) => <Button key={target.id} size="sm" variant="outline" data-tour={target.id}>{target.label}</Button>)}
        </div>
      )}
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>{label}</Button>
      <GuidedTour steps={steps} open={open} onOpenChange={setOpen} />
    </div>
  );
}

const CENTER_STEP: TourStep[] = [{ id: "hola", icon: "rocket", title: "El calendario cambió", description: "Tres cosas nuevas en un minuto. Sal cuando quieras con Escape." }];
const POINT_STEP: TourStep[] = [{ id: "filtros", icon: "filter", target: '[data-tour="tour-v-filtros"]', title: "Filtra por barbero", description: "Los filtros recuerdan tu última elección." }];
const DO_STEP: TourStep[] = [{ id: "crear", icon: "pointer", target: '[data-tour="tour-v-crear"]', advanceOnTargetClick: true, title: "Pruébalo tú", description: "Pulsa «Crear cita»: este paso avanza al tocarlo." }, { id: "fin", icon: "feedback", title: "¡Listo!", description: "Si algo no te convence, cuéntanoslo." }];

export const guidedTourVisual: DocVisual = {
  variants: {
    title: "Tipos de paso",
    lead: "Cada paso es de una de tres formas. Toca uno; lánzalos de verdad en Casos.",
    items: [
      { id: "center", label: "Centrado", note: "Sin target: la tarjeta en el centro, para presentar.", code: '{ id: "hola", title: "…", description: "…" }', render: () => <TourTrigger steps={CENTER_STEP} label="Ver el paso" /> },
      { id: "target", label: "Señala", note: "target: recorta el elemento del velo y lo rodea con un anillo.", code: '{ id: "filtros", target: \'[data-tour="filtros"]\', … }', render: () => <TourTrigger steps={POINT_STEP} targets={[{ id: "tour-v-filtros", label: "Filtros" }]} label="Ver el paso" /> },
      { id: "do", label: "Hazlo tú", note: "advanceOnTargetClick: avanza cuando se toca lo resaltado.", code: '{ id: "crear", target: \'[data-tour="crear"]\', advanceOnTargetClick: true, … }', render: () => <TourTrigger steps={DO_STEP} targets={[{ id: "tour-v-crear", label: "Crear cita" }]} label="Ver el paso" /> },
    ],
  },
  anatomy: {
    lead: "Un paso del recorrido sobre la pantalla. Para lanzarlo de verdad, ve a Casos.",
    render: () => <TourAnatomyStill />,
    marks: ["El velo, con el objetivo recortado (deja pasar los clics) y su anillo.", "La tarjeta: icono, título y descripción del paso.", "«Paso N de M» y la barra de progreso.", "Atrás, Continuar o Finalizar, y ✕ para salir."],
  },
  cases: {
    lead: "Cada tipo de paso, de verdad: lánzalo con su botón.",
    items: [
      { id: "center", label: "Centrado", note: "Un aviso sin objetivo: sale Finalizar directamente.", code: "<GuidedTour steps={[paso]} open={open} onOpenChange={setOpen} />", render: () => <TourTrigger steps={CENTER_STEP} label="Ver el paso" /> },
      { id: "target", label: "Señala «Filtros»", note: "El velo recorta el botón y lo rodea.", code: "{ target: '[data-tour=\"filtros\"]' }", render: () => <TourTrigger steps={POINT_STEP.map((step) => ({ ...step, target: '[data-tour="tour-c-filtros"]' }))} targets={[{ id: "tour-c-filtros", label: "Filtros" }]} label="Ver el paso" /> },
      { id: "do", label: "Hazlo tú", note: "Pulsa «Crear cita» con el recorrido abierto para avanzar.", code: "{ advanceOnTargetClick: true }", render: () => <TourTrigger steps={DO_STEP.map((step) => (step.target ? { ...step, target: '[data-tour="tour-c-crear"]' } : step))} targets={[{ id: "tour-c-crear", label: "Crear cita" }]} label="Ver el paso" /> },
    ],
  },
  inAction: { lead: "La agenda estrena filtro por barbero y cobro desde la cita. El recorrido lo enseña sobre la pantalla real y el último paso espera a que se pruebe.", hint: "Pulsa «Qué cambió»", render: () => <TourScene /> },
  keyboard: [
    { key: "Escape", does: "cierra el recorrido sin completarlo" },
    { key: "Tab", does: "recorre Atrás, Continuar/Finalizar y cerrar" },
    { key: "Enter / Espacio", does: "pulsa el botón con el foco" },
  ],
  checks: [
    { id: "data-tour", title: "Objetivos con data-tour", detail: "Señala con un atributo estable, no con clases de estilo.", code: 'data-tour="filtros"' },
    { id: "few", title: "Cuatro o cinco pasos", detail: "El último lleva a la acción que quieres: el botón de comentarios.", code: "steps.length <= 5" },
    { id: "fallback", title: "Objetivos de reserva", detail: "Da una lista (nav, aside) cuando cambia entre escritorio y celular.", code: 'target: "nav, aside"' },
    { id: "complete", title: "Completar no es cerrar", detail: "onComplete solo con Finalizar; Escape o ✕ no cuentan como visto.", code: "onComplete={marcarVisto}" },
    { id: "not-only", title: "Nada solo en el recorrido", detail: "Lo imprescindible también vive en la pantalla.", code: "<HelpDrawer />" },
  ],
  rules: [
    {
      title: "Cuatro o cinco pasos",
      bad: { note: "«Paso 1 de 12»: la barra casi vacía ya anuncia que es largo.", render: () => <TourCardStill index={0} total={12} title="Bienvenido al calendario" description="Empecemos por la cabecera." /> },
      good: { note: "Cuatro pasos: se termina antes de cansar.", render: () => <TourCardStill index={0} total={4} title="Bienvenido al calendario" description="Empecemos por la cabecera." /> },
    },
    {
      title: "Un paso, una idea",
      bad: { note: "Filtros, colores y cobro en un solo párrafo: no se lee.", render: () => <TourCardStill index={1} total={4} icon="filter" title="Lo nuevo de la agenda" description="Ahora puedes filtrar por barbero, los colores dicen si la cita está cobrada o pendiente y desde la tarjeta se cobra sin salir del calendario." /> },
      good: { note: "Una frase por paso, señalando lo que nombra.", render: () => <TourCardStill index={1} total={4} icon="filter" title="Filtra por barbero" description="Mateo, Daniela o Camilo: la agenda recuerda tu elección." /> },
    },
  ],
  history: [MOLD_HISTORY, { date: "30 sep 2026", title: "Nace GuidedTour", body: "Coachmarks con velo recortado y pasos que avanzan al tocar." }],
};

/* ── FeedbackCampaign ──────────────────────────────────────────────────────────────────── */

const BASE: FeedbackCampaignConfig = {
  id: "doc-calendario",
  name: "Calendario nuevo",
  sections: SECTIONS,
  tour: [
    { id: "hola", icon: "rocket", title: "Estrenamos calendario", description: "Recórrelo y dinos qué cambiarías." },
    { id: "boton", icon: "feedback", target: FEEDBACK_LAUNCHER_TARGET, title: "Tu opinión, aquí", description: "Este botón te acompaña en todas las páginas." },
  ],
};
const NO_TOUR: FeedbackCampaignConfig = { ...BASE, id: "doc-calendario-sin-recorrido", tour: undefined };

function CampaignMount({ campaign, autoStartTour = true, withRelaunch = false }: { campaign: FeedbackCampaignConfig; autoStartTour?: boolean; withRelaunch?: boolean }) {
  const [mounted, setMounted] = React.useState(false);
  const startTour = React.useRef<(() => void) | null>(null);
  const reset = () => {
    try {
      window.localStorage.removeItem(campaignKey(campaign.id, "tour"));
      window.localStorage.removeItem(campaignKey(campaign.id, "opened"));
    } catch {
      /* sin almacenamiento no hay nada que borrar */
    }
    setMounted(false);
  };
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant={mounted ? "outline" : "default"} onClick={() => setMounted((value) => !value)}>{mounted ? "Quitar" : "Montar"}</Button>
        {withRelaunch && mounted && <Button size="sm" variant="secondary" onClick={() => startTour.current?.()}>Ver el recorrido</Button>}
        <Button size="sm" variant="ghost" onClick={reset}>Como nuevo</Button>
      </div>
      {mounted && <span className="text-xs text-text-muted">El botón está en la esquina de la ventana.</span>}
      {mounted && <FeedbackCampaign campaign={campaign} context="Calendario" autoStartTour={autoStartTour} startTourRef={startTour} onSubmit={() => new Promise<void>((resolve) => window.setTimeout(resolve, 600))} />}
    </div>
  );
}

function CampaignThumb({ line, highlight = false, collapsed = false }: { line: string; highlight?: boolean; collapsed?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <FeedbackLauncher className={STATIC} highlight={highlight} collapsed={collapsed} />
      <span className="font-mono text-[11px] text-text-muted">{line}</span>
    </div>
  );
}

export const feedbackCampaignVisual: DocVisual = {
  variants: {
    lead: "Lo que ve la persona según cómo se monte. Toca uno; móntalos de verdad en Casos.",
    items: [
      { id: "tour", label: "Con recorrido", note: "La primera vez arranca el recorrido solo.", code: '<FeedbackCampaign campaign={campana} context="Calendario" onSubmit={enviar} />', render: () => <CampaignThumb line="Paso 1 de 2 · Estrenamos calendario" highlight /> },
      { id: "no-tour", label: "Sin recorrido", note: "Sin tour: solo el botón y el diálogo.", code: "campaign={{ …, tour: undefined }}", render: () => <CampaignThumb line="Solo el botón, latiendo" highlight /> },
      { id: "manual", label: "Recorrido a mano", note: "autoStartTour={false} y startTourRef para lanzarlo desde Ayuda.", code: "<FeedbackCampaign autoStartTour={false} startTourRef={startTour} … />", render: () => <CampaignThumb line="Ayuda › Ver el recorrido" /> },
      { id: "used", label: "Ya opinó", note: "Abierto una vez, el botón se contrae y deja de latir.", code: "// lo recuerda por campaign.id", render: () => <CampaignThumb line="Recordado en este navegador" collapsed /> },
    ],
  },
  cases: {
    lead: "Monta la campaña: el lanzador aparece en la esquina de la ventana. Una a la vez.",
    items: [
      { id: "tour", label: "Con recorrido", note: "Al montarla sale el recorrido tras 700 ms.", code: "<FeedbackCampaign campaign={campana} … />", render: () => <CampaignMount campaign={BASE} /> },
      { id: "no-tour", label: "Sin recorrido", note: "Solo el botón y el diálogo.", code: "campaign={{ …, tour: undefined }}", render: () => <CampaignMount campaign={NO_TOUR} /> },
      { id: "manual", label: "Recorrido a mano", note: "«Ver el recorrido» llama a startTourRef.", code: "startTourRef.current?.()", render: () => <CampaignMount campaign={BASE} autoStartTour={false} withRelaunch /> },
    ],
  },
  anatomy: {
    lead: "Tres piezas del sistema y una memoria.",
    render: () => (
      <Pinned pins={["-top-3 -left-3", "-top-3 right-0"]}>
        <div className="flex items-center gap-6">
          <FeedbackLauncher className={STATIC} highlight />
          <FeedbackLauncher className={STATIC} collapsed />
        </div>
      </Pinned>
    ),
    marks: ["La primera vez: el recorrido (GuidedTour) y el botón latiendo.", "Ya abierto una vez: el botón se contrae y deja de latir. El diálogo es FeedbackDialog; la memoria va por campaña en el navegador."],
  },
  inAction: { lead: "El lanzamiento de la agenda nueva en una sucursal: recorrido la primera vez, botón en la esquina y el diálogo con la página puesta.", hint: "Pulsa «Lanzar»", render: () => <CampaignScene /> },
  keyboard: [
    { key: "Tab", does: "llega al botón flotante" },
    { key: "Enter / Espacio", does: "abre o cierra el diálogo (y cierra el recorrido si estaba abierto)" },
    { key: "Escape", does: "cierra el recorrido o el diálogo" },
  ],
  checks: [
    { id: "id", title: "Un id por lanzamiento", detail: "Otro id es otra memoria: todos ven el recorrido nuevo.", code: 'id: "calendario-2026-12"' },
    { id: "last-step", title: "El último paso al botón", detail: "Apúntalo a la constante del botón.", code: "target: FEEDBACK_LAUNCHER_TARGET" },
    { id: "one", title: "Una campaña a la vez", detail: "Dos campañas son dos botones en la misma esquina.", code: "{campaign && <FeedbackCampaign … />}" },
    { id: "door", title: "Una sola puerta al diálogo", detail: "Con dialogOpen el menú lateral abre este mismo diálogo.", code: "dialogOpen={open} onDialogOpenChange={setOpen}" },
  ],
  rules: [
    {
      title: "Una campaña a la vez",
      bad: { note: "Dos campañas montadas: dos botones en la misma esquina.", render: () => <CampaignCorner double /> },
      good: { note: "Una campaña, un botón: no hay que elegir dónde opinar.", render: () => <CampaignCorner /> },
    },
    {
      title: "El último paso, al botón",
      bad: { note: "El recorrido acaba en el centro y nadie sabe dónde opinar.", render: () => <CampaignLastStep /> },
      good: { note: "FEEDBACK_LAUNCHER_TARGET: el último paso señala el botón.", render: () => <CampaignLastStep pointed /> },
    },
  ],
  history: [MOLD_HISTORY, { date: "30 sep 2026", title: "Nace FeedbackCampaign", body: "Recorrido, botón y diálogo para recoger comentarios en masa tras un lanzamiento." }],
};

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

/** Una pantalla en pequeño con el lanzador dentro del contenido o en su esquina. */
function LauncherFrame({ inside = false, tone = "primary", used = true }: { inside?: boolean; tone?: "primary" | "muted"; used?: boolean }) {
  const toneClass = tone === "muted" ? "bg-surface-muted text-text-muted shadow-none" : "";
  return (
    <div className="relative h-44 w-[260px] overflow-hidden rounded-2xl border border-border/60 bg-surface-subtle p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-text-primary">Agenda · Chapinero</span>
        <Button size="sm">Crear cita</Button>
      </div>
      <div className="mt-2 flex flex-col gap-1.5">
        {["9:00 · Santiago Pérez", "9:45 · Andrés Gómez"].map((row) => (
          <div key={row} className="rounded-lg bg-surface px-2.5 py-1.5 text-xs text-text-secondary">{row}</div>
        ))}
        {inside && <FeedbackLauncher className={`${STATIC} self-start`} />}
      </div>
      {!inside && <FeedbackLauncher className={`absolute bottom-3 right-3 ${toneClass}`} collapsed={used} highlight={!used} />}
    </div>
  );
}

/** El diálogo de feedback por dentro, en línea: las mismas piezas sin el modal. */
function DialogStill({ askPage = false, error }: { askPage?: boolean; error?: string }) {
  return (
    <div className="flex w-[270px] flex-col gap-2.5 rounded-2xl border border-border/60 bg-surface p-3 shadow-card">
      <Text weight="semibold">Enviar comentario</Text>
      <ToggleGroup type="single" variant="outline" size="sm" defaultValue="improvement" aria-label="Tipo">
        <ToggleGroupItem value="improvement">Mejora</ToggleGroupItem>
        <ToggleGroupItem value="bug">Error</ToggleGroupItem>
        <ToggleGroupItem value="idea">Idea</ToggleGroupItem>
      </ToggleGroup>
      {askPage && <Input aria-label="Página" placeholder="¿En qué página estabas?" />}
      <Textarea aria-label="Comentario" aria-invalid={Boolean(error)} defaultValue="El cobro desde la tarjeta tarda en abrir." className="min-h-14 resize-none" />
      {error && <Text size="xs" tone="negative" weight="medium">{error}</Text>}
      {!askPage && (
        <label className="flex items-center gap-2">
          <Checkbox defaultChecked />
          <Text as="span" size="sm">Incluir la página <Text as="span" size="sm" weight="semibold">Calendario</Text></Text>
        </label>
      )}
      <Button size="sm" className="self-end">{error ? "Reintentar" : "Enviar"}</Button>
    </div>
  );
}

/** El diálogo entero, quieto y en línea, con cada parte marcada para la Anatomía. */
function DialogAnatomyStill() {
  return (
    <div className="flex w-[290px] flex-col gap-2.5 rounded-2xl border border-border/60 bg-surface p-3 shadow-card">
      <Text weight="semibold">Enviar comentario</Text>
      <div data-anatomy-part="1" className="w-fit">
        <ToggleGroup type="single" variant="outline" size="sm" defaultValue="improvement" aria-label="Tipo">
          <ToggleGroupItem value="improvement">Mejora</ToggleGroupItem>
          <ToggleGroupItem value="bug">Error</ToggleGroupItem>
          <ToggleGroupItem value="idea">Idea</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div data-anatomy-part="2" className="flex flex-wrap gap-1">
        {SECTIONS.map((section, index) => (
          <span key={section.value} className={index === 0 ? "rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary" : "rounded-full border border-border/60 px-2 py-0.5 text-xs text-text-secondary"}>{section.label}</span>
        ))}
      </div>
      <div data-anatomy-part="3" className="flex flex-col gap-1">
        <Textarea aria-label="Comentario" defaultValue="El cobro desde la tarjeta tarda en abrir." className="min-h-14 resize-none" />
        <Text as="span" size="xs" tone="muted" className="self-end tabular-nums">41 / 1000</Text>
      </div>
      <div data-anatomy-part="4" className="flex gap-1.5">
        {(["crop", "video", "image"] as const).map((icon) => (
          <span key={icon} className="flex size-8 items-center justify-center rounded-lg border border-border/60"><ThemaIcon name={icon} size="sm" /></span>
        ))}
      </div>
      <div data-anatomy-part="5" className="flex flex-col gap-2">
        <label className="flex items-center gap-2">
          <Checkbox defaultChecked />
          <Text as="span" size="sm">Incluir la página <Text as="span" size="sm" weight="semibold">Calendario</Text></Text>
        </label>
        <label className="flex items-center gap-2">
          <Checkbox />
          <Text as="span" size="sm">Pueden contactarme</Text>
        </label>
        <Button size="sm" className="self-end">Enviar</Button>
      </div>
    </div>
  );
}

/** Un paso del recorrido sobre una pantalla pequeña: velo con el objetivo recortado y la tarjeta al lado. */
function TourAnatomyStill() {
  return (
    <div className="relative w-[330px] overflow-hidden rounded-2xl border border-border/60 bg-surface p-3">
      <div className="flex items-center gap-2">
        <span className="h-2 w-20 rounded-full bg-surface-subtle" />
        <span className="ml-auto" />
        <span data-anatomy-part="1" className="relative z-raised rounded-lg bg-surface px-2.5 py-1 text-xs font-medium text-text-primary ring-2 ring-primary ring-offset-2 ring-offset-transparent">Filtros</span>
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-black/45" />
      <div className="relative z-raised mt-4 w-[240px] overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-premium">
        <div data-anatomy-part="3" className="h-1 w-full bg-surface-subtle">
          <div style={{ transform: "scaleX(0.5)" }} className="h-full w-full origin-left bg-primary" />
        </div>
        <div className="flex flex-col gap-2.5 p-3">
          <div data-anatomy-part="2" className="flex flex-col gap-2">
            <div className="flex items-start gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-card"><ThemaIcon name="filter" size="sm" tone="inverse" /></span>
              <div className="min-w-0 flex-1">
                <Text variant="small" tone="primary" className="uppercase tracking-wider"><span data-anatomy-part="3">Paso 2 de 4</span></Text>
                <Heading level={6} weight="semibold">Filtra la agenda</Heading>
              </div>
            </div>
            <Text size="sm" tone="secondary">Elige barbero o estado para ver solo lo tuyo.</Text>
          </div>
          <div data-anatomy-part="4" className="flex items-center justify-between border-t border-border/60 pt-2.5">
            <Button size="sm" variant="ghost">Atrás</Button>
            <Button size="sm">Continuar<ThemaIcon name="chevronRight" size="sm" tone="inverse" /></Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** La tarjeta de un paso del recorrido, quieta y en línea (sin velo ni portal). */
function TourCardStill({ index, total, title, description, icon = "rocket" }: { index: number; total: number; title: string; description: string; icon?: IconName }) {
  return (
    <div className="w-[260px] overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-premium">
      <div className="h-1 w-full bg-surface-subtle">
        <div style={{ transform: `scaleX(${(index + 1) / total})` }} className="h-full w-full origin-left bg-primary" />
      </div>
      <div className="flex flex-col gap-2.5 p-3">
        <div className="flex items-start gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-card">
            <ThemaIcon name={icon} size="sm" tone="inverse" />
          </span>
          <div className="min-w-0 flex-1">
            <Text variant="small" tone="primary" className="uppercase tracking-wider">Paso {index + 1} de {total}</Text>
            <Heading level={6} weight="semibold">{title}</Heading>
          </div>
        </div>
        <Text size="sm" tone="secondary">{description}</Text>
        <div className="flex justify-end border-t border-border/60 pt-2.5">
          <Button size="sm">{index + 1 === total ? "Finalizar" : "Continuar"}<ThemaIcon name="chevronRight" size="sm" tone="inverse" /></Button>
        </div>
      </div>
    </div>
  );
}

/** La esquina de la ventana con una o dos campañas montadas. */
function CampaignCorner({ double = false }: { double?: boolean }) {
  return (
    <div className="relative h-40 w-[240px] overflow-hidden rounded-2xl border border-border/60 bg-surface-subtle p-3">
      <span className="text-sm font-semibold text-text-primary">Calendario nuevo</span>
      <div className="absolute bottom-3 right-3 flex flex-col items-end gap-2">
        {double && <FeedbackLauncher className={STATIC} label="Opina" highlight />}
        <FeedbackLauncher className={STATIC} highlight />
      </div>
    </div>
  );
}

/** El último paso del recorrido de una campaña: suelto en el centro o señalando el botón. */
function CampaignLastStep({ pointed = false }: { pointed?: boolean }) {
  return (
    <div className="flex flex-col items-end gap-2">
      <TourCardStill index={1} total={2} icon="feedback" title={pointed ? "Tu opinión, aquí" : "¡Listo!"} description={pointed ? "Este botón te acompaña en todas las páginas." : "Gracias por recorrer el calendario."} />
      <FeedbackLauncher className={`${STATIC} ${pointed ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "opacity-60"}`} collapsed />
    </div>
  );
}
