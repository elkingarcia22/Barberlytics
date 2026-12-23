import { ThemaIcon } from "@/icons";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { A11yChecklist, type A11yCheck } from "./dos/contrastKit";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { AlternativesTable } from "./gestures/AlternativesTable";
import { ArenaLab } from "./gestures/ArenaLab";
import { GestureGallery } from "./gestures/GestureGallery";
import { GESTURES } from "./gestures/gesturesData";
import { HapticsBoard } from "./gestures/HapticsBoard";
import { ScreenTransitions } from "./gestures/ScreenTransitions";
import { SpringLab } from "./gestures/SpringLab";
import { ThreeMoments } from "./gestures/ThreeMoments";
import { ThresholdLab } from "./gestures/ThresholdLab";

/* ── Qué hacer y qué no ─────────────────────────────────────────────────────────────────── */

function Row({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex w-72 items-stretch overflow-hidden rounded-xl border border-border/60 bg-card text-sm">
      <span className="flex flex-1 items-center justify-between gap-2 px-4 py-3 text-text-primary">{children}</span>
      {action}
    </div>
  );
}

const Danger = () => <span className="flex w-20 items-center justify-center bg-destructive text-xs font-semibold text-destructive-foreground">Cancelar</span>;

const RULES: readonly DosCase[] = [
  {
    title: "El gesto es un atajo",
    bad: { node: <Row>Carlos Pérez · 10:30</Row>, note: "Cancelar solo está al deslizar y nada lo dice: quien no lo descubre, no puede." },
    good: {
      node: (
        <Row>
          Carlos Pérez · 10:30
          <ThemaIcon name="more" className="size-4 text-text-muted" />
        </Row>
      ),
      note: "Las mismas acciones están en el «⋯». Deslizar solo ahorra un toque.",
    },
  },
  {
    title: "Lo que se ejecuta solo, se deshace",
    bad: { node: <Row action={<Danger />}>Carlos Pérez</Row>, note: "Un deslizar largo cancela la cita y no hay vuelta atrás." },
    good: {
      node: (
        <div className="flex w-72 items-center justify-between rounded-xl bg-foreground px-4 py-3 text-sm text-background">
          Cita de Carlos cancelada
          <span className="font-semibold underline">Deshacer</span>
        </div>
      ),
      note: "Se ejecuta y enseguida ofrece «Deshacer». Si no se puede deshacer, no se ejecuta al deslizar.",
    },
  },
  {
    title: "Una vibración por resultado",
    bad: { node: <p className="max-w-72 text-center text-sm text-text-primary">Vibra al tocar, al cargar y al terminar.</p>, note: "Tres avisos para un cobro: la mano deja de hacerles caso." },
    good: { node: <p className="max-w-72 text-center text-sm text-text-primary">Vibra una vez, cuando sale «Cobro hecho».</p>, note: "La vibración y lo que se ve dicen lo mismo, a la vez." },
  },
];

const DOES = [
  "Pon la acción más usada primero: es la que se ejecuta al deslizar del todo.",
  "Deja libres los 24 puntos del borde: ahí vive «Atrás».",
  "Haz que la pieza siga al dedo desde el primer punto.",
  "Prueba cada gesto con una mano y con el pulgar.",
];
const DONTS = [
  "No pongas dos gestos de lado en el mismo sitio.",
  "No pidas dos dedos sin ofrecer una forma con uno.",
  "No vibres al desplazarse, al cargar ni al escribir.",
  "No cambies lo que hace el borde de la pantalla.",
];

const CHECKS: readonly A11yCheck[] = [
  { id: "otra-forma", title: "Cada gesto tiene otra forma", detail: "Un botón o un menú hace lo mismo con un solo toque.", code: "WCAG 2.5.7" },
  { id: "un-dedo", title: "Se puede con un dedo", detail: "Lo que pide dos, como ampliar, también sale con doble toque.", code: "WCAG 2.5.1" },
  { id: "lector", title: "El lector ofrece las acciones", detail: "Deslizar y reordenar van como acciones de la fila.", code: "accessibilityActions" },
  { id: "soltar", title: "Se decide al soltar", detail: "Si te arrepientes, vuelves atrás sin levantar el dedo.", code: "WCAG 2.5.2" },
  { id: "menos", title: "Respeta «Reducir movimiento»", detail: "El gesto funciona igual; la pieza cambia sin recorrido.", code: "useReducedMotion()" },
  { id: "vibracion", title: "La vibración no va sola", detail: "Quien la tenga apagada se entera por lo que ve o por lo que oye.", code: "haptic()" },
];

const SWIPE_CODE = `import { ListItem, SwipeRow } from "~/vaho/lists";

<SwipeRow
  rowLabel="Carlos Pérez, 10:30, Corte"
  fullSwipe                         // solo si se puede deshacer
  leading={[{ id: "confirm", label: "Confirmar", icon: "check", tone: "positive", onPress: confirm }]}
  trailing={[
    { id: "charge", label: "Cobrar", icon: "wallet", onPress: charge },
    { id: "cancel", label: "Cancelar", icon: "close", tone: "danger", onPress: cancel },
  ]}
>
  <ListItem title="Carlos Pérez" description="10:30 · Corte" />
</SwipeRow>`;

const HAPTIC_CODE = `import { haptic } from "~/vaho/haptics/haptics";

haptic("success");    // al terminar, junto al aviso que se ve
haptic("selection");  // al cambiar de día o de opción`;

const SPRING_CODE = `import { useReducedMotion, withSpring } from "react-native-reanimated";

const reduceMotion = useReducedMotion();

onUpdate: (event) => { offset.value = event.translationX; },        // 1 a 1 con el dedo
onDeactivate: () => {
  offset.value = reduceMotion ? 0 : withSpring(0, { damping: 24, stiffness: 240 });
},`;

const ARENA_CODE = `const pan = usePanGesture({
  activeOffsetX: [-15, 15],   // de lado: el gesto se queda con el dedo
  failOffsetY: [-12, 12],     // en vertical: se lo deja a la página
  hitSlop: { left: -24 },     // el borde es de «Atrás»
});`;

/* ── La página ──────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "gestos",
    label: "Los gestos",
    sections: [
      { id: "todos", title: "Todo lo que hace el dedo", lead: "Elige un gesto: primero lo hace el dedo y luego tú. Las distancias son las de la app.", content: <GestureGallery /> },
      { id: "cuanto", title: "Cuánto hay que mover", lead: "Las marcas son las de la app. Arrastra, suelta y mira qué pasaría.", content: <ThresholdLab /> },
      { id: "quien-gana", title: "Quién se queda con el dedo", lead: "La página y la pieza quieren el mismo dedo. Decide hacia dónde se movió primero.", content: <ArenaLab /> },
    ],
  },
  {
    id: "movimiento",
    label: "Movimiento",
    sections: [
      { id: "tres-momentos", title: "Los tres momentos", lead: "Tira del asa despacio y luego suéltala: cada momento tiene su respuesta.", content: <ThreeMoments /> },
      { id: "resortes", title: "Resorte o duración", lead: "Lo que sueltas sigue con un resorte; lo que entra solo, con una curva.", content: <SpringLab /> },
      { id: "entradas", title: "Cómo entra cada pantalla", lead: "De dónde viene una pantalla dice cómo se vuelve.", content: <ScreenTransitions /> },
    ],
  },
  {
    id: "vibracion",
    label: "Vibración",
    sections: [{ id: "momentos", title: "Seis momentos", lead: "La vibración acompaña algo que ya se ve. Nunca es el único aviso.", content: <HapticsBoard /> }],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      { id: "sin-el-gesto", title: "Sin el gesto", lead: "Todo lo que hace un gesto se puede hacer también así.", content: <AlternativesTable /> },
      { id: "antes-de-entregar", title: "Antes de entregar", lead: "Repásalo en el teléfono, no solo en el navegador.", content: <A11yChecklist checks={CHECKS} readyNote="Los gestos de esta pantalla funcionan para todos." /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "deslizar-codigo", title: "Una fila que se desliza", lead: "Las acciones van una vez y salen al deslizar y en el lector de pantalla.", content: <CodeCard code={SWIPE_CODE} language="tsx" file="apps/mobile/src/vaho/lists/SwipeRow.tsx" /> },
      { id: "vibrar-codigo", title: "Vibrar", lead: "Por momento, no por fuerza: cada sistema pone la suya.", content: <CodeCard code={HAPTIC_CODE} language="tsx" file="src/lib/haptics/haptics.ts" /> },
      { id: "resorte-codigo", title: "Seguir y soltar", lead: "Mientras hay dedo, sin animación; al soltar, resorte.", content: <CodeCard code={SPRING_CODE} language="tsx" file="apps/mobile/src/vaho/date/PeriodSwipe.tsx" /> },
      { id: "limites-codigo", title: "Convivir con el scroll", lead: "Los dos límites que deciden quién se queda con el dedo.", content: <CodeCard code={ARENA_CODE} language="tsx" file="apps/mobile/src/vaho/date/PeriodSwipe.tsx" /> },
    ],
  },
];

const AI_BRIEF =
  "Gestos en Vaho móvil (apps/mobile, React Native): el gesto es un atajo, siempre hay un botón o menú que hace lo mismo y va como accessibilityActions. SwipeRow: acciones de 80 pt, dos por lado, abre a los 40 pt, ejecuta la primera al 55 % del ancho solo si se puede deshacer. PeriodSwipe: 25 % del ancho o 800 pt/s, deja libres 24 pt del borde. Mantener: 350 ms. Mientras hay dedo la pieza lo sigue 1 a 1; al soltar, withSpring({ damping: 24, stiffness: 240 }); con Reducir movimiento, sin recorrido. haptic('success' | 'warning' | 'error' | 'selection' | 'tap' | 'press') solo acompaña un resultado visible.";

export function GesturesPage() {
  return (
    <DosDocLayout
      title="Gestos"
      lead="Lo que hace el dedo en la app y cómo responde Vaho. Cuánto hay que mover, cuándo vibra y qué hace la pieza al soltarla. Cada gesto tiene otra forma de hacerse."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="pointer" size="xs" />}>{`${GESTURES.length} gestos`}</DosChip>
          <DosChip>6 vibraciones</DosChip>
          <DosChip>iOS · Android</DosChip>
        </>
      }
      actions={<CopyAction text={AI_BRIEF} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
