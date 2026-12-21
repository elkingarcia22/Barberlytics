import { LogoGrowth, LogoMotion } from "@/components/atmosphere";
import { Skeleton } from "@/components/ui/skeleton";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import type { DocVisual } from "../../types";
import { AgendaRows, RuleStage } from "./ruleScenes";
import { fromMovement } from "./shared";
import { LOGO_MOTION_PARTS, LogoGrowthAnatomy, LogoMotionAnatomy, LogoMotionInAction } from "./brandScenes";

/** Las fichas del logo en movimiento: los gestos cortos y «Crece». */

/* ── LogoMotion ────────────────────────────────────────────────────────────────────────── */

export const logoMotionVisual: DocVisual = {
  variants: {
    lead: "Cuatro gestos. Toca uno.",
    items: [
      { id: "heartbeat", label: "Latido", note: "Algo está vivo o pide atención.", code: '<LogoMotion kind="heartbeat" />', render: () => <LogoMotion kind="heartbeat" /> },
      { id: "loader", label: "Carga", note: "Mientras arranca la app.", code: '<LogoMotion kind="loader" label="Cargando Barberlytics" />', render: () => <LogoMotion kind="loader" /> },
      { id: "entrance", label: "Entrada", note: "El logo aparece en una cabecera.", code: '<LogoMotion kind="entrance" loop={false} />', render: () => <LogoMotion kind="entrance" /> },
      { id: "shine", label: "Brillo", note: "Un logro o un momento premium.", code: '<LogoMotion kind="shine" />', render: () => <LogoMotion kind="shine" /> },
    ],
  },
  sizes: {
    lead: "`height` en px. La flecha aguanta desde 16; el logotipo, desde 20.",
    items: [
      { id: "20", label: "20", note: "Lo mínimo del logotipo", render: () => <LogoMotion kind="shine" height={20} /> },
      { id: "34", label: "34", note: "Por defecto del logotipo", render: () => <LogoMotion kind="shine" /> },
      { id: "56", label: "56", note: "Por defecto de la flecha", render: () => <LogoMotion kind="heartbeat" /> },
    ],
  },
  anatomy: {
    lead: "El logo de siempre con un gesto encima: cada gesto mueve unas partes del logotipo.",
    render: () => <LogoMotionAnatomy />,
    parts: LOGO_MOTION_PARTS,
    marks: [
      "La flecha, en el gradiente de marca: latido y carga se hacen solo con ella.",
      "«lytics», en el mismo gradiente: el brillo cruza el logotipo entero en diagonal.",
      "«Barber», en la tinta del texto (`currentColor`): sigue al modo sin props.",
    ],
  },
  inAction: { lead: "El arranque de la app: la flecha se llena mientras carga la agenda y, al entrar, el logo queda quieto.", hint: "Abre la app otra vez", render: () => <LogoMotionInAction /> },
  rules: [
    {
      title: "El logo de trabajo va quieto",
      bad: { note: "Late sin parar encima de la agenda: se lleva la mirada.", render: () => <RuleStage><div className="flex h-full flex-col"><LogoMotion kind="heartbeat" height={20} className="px-3 pt-3" /><AgendaRows rows={3} /></div></RuleStage> },
      good: { note: "BarberlyticsLogo quieto; el gesto se guarda para el arranque.", render: () => <RuleStage><div className="flex h-full flex-col"><BarberlyticsLogo variant="mark" height={20} className="ml-3 mt-3 text-text-primary" /><AgendaRows rows={3} /></div></RuleStage> },
    },
    {
      title: "No en cada carga",
      bad: { note: "El logo llenándose en una lista: no dice qué viene.", render: () => <RuleStage className="flex items-center justify-center"><LogoMotion kind="loader" /></RuleStage> },
      good: { note: "La lista se espera con su esqueleto.", render: () => <RuleStage className="flex flex-col justify-center gap-3 p-4"><Skeleton className="h-8 w-full" /><Skeleton className="h-8 w-full" /><Skeleton className="h-8 w-3/4" /></RuleStage> },
    },
  ],
  checks: [
    { id: "label", title: "Con nombre si informa", detail: "Cargando sin otro texto al lado: dale label.", code: 'label="Cargando Barberlytics"' },
    { id: "reduced", title: "El logo final con reducir movimiento", detail: "Activa la preferencia: se ve entero y quieto.", code: "prefers-reduced-motion: reduce" },
    { id: "once", title: "La entrada, una sola vez", detail: "En una cabecera real no se repite.", code: 'kind="entrance" loop={false}' },
    { id: "size", title: "Por encima del mínimo", detail: "20 px el logotipo, 16 px la flecha.", code: "height={20}" },
  ],
  history: [fromMovement("Nace LogoMotion", "Los gestos sencillos de Barberlytics › Movimiento pasan al sistema.")],
};

/* ── LogoGrowth ────────────────────────────────────────────────────────────────────────── */

export const logoGrowthVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Tres momentos de la misma animación. Toca uno.",
    items: [
      { id: "logo", label: "El logo", note: "100 %: entra el nombre y se queda.", code: "<LogoGrowth />", render: () => <LogoGrowth progress={1} className="h-40" /> },
      { id: "bars", label: "Suben las barras", note: "40 %: la tendencia remonta sobre ellas.", code: "<LogoGrowth progress={0.4} />", render: () => <LogoGrowth progress={0.4} className="h-40" /> },
      { id: "arrow", label: "Se vuelve flecha", note: "62 %: la gráfica se recoge en la flecha.", code: "<LogoGrowth progress={0.62} />", render: () => <LogoGrowth progress={0.62} className="h-40" /> },
    ],
  },
  inAction: { lead: "Entera, como abre una presentación.", hint: "Corre una vez al entrar en pantalla.", render: () => <LogoGrowth /> },
  anatomy: {
    lead: "Una sola animación en tres tramos: la gráfica crece, se vuelve flecha y entra el nombre.",
    render: () => <LogoGrowthAnatomy />,
    marks: [
      "Suben las barras y la tendencia remonta sobre ellas (40 %).",
      "La gráfica se recoge en la flecha del logo (62 %).",
      "Entra el nombre y se queda: el final, que es lo que se ve con reducir movimiento.",
    ],
  },
  checks: [
    { id: "label", title: "Tiene nombre", detail: "El escenario es una imagen: se lee «Barberlytics».", code: 'role="img" aria-label="Barberlytics"' },
    { id: "reduced", title: "El logo final con reducir movimiento", detail: "Activa la preferencia: aparece terminado.", code: "prefers-reduced-motion: reduce" },
    { id: "once", title: "Una sola vez", detail: "Corre al verse y no se repite.", code: "<LogoGrowth />" },
    { id: "narrow", title: "Cabe a 375 px", detail: "Toma el ancho del contenedor: revisa que se lea el nombre.", code: "w-full" },
  ],
  history: [fromMovement("Nace LogoGrowth", "«Crece», la animación grande del logo, pasa al sistema.")],
};
