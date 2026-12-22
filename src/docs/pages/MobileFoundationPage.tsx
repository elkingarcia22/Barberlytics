import { ThemaIcon } from "@/icons";
import { Hand } from "@/icons/glyphs/Hand";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { routeToHash } from "../router";
import { A11yChecklist, type A11yCheck } from "./dos/contrastKit";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { ClassExplorer } from "./mobile/ClassExplorer";
import { LargeTextLab } from "./mobile/LargeTextLab";
import { PRINCIPLES } from "./mobile/mobileData";
import { PageMap } from "./mobile/PageMap";
import { PieceMap } from "./mobile/PieceMap";
import { RoleTabs } from "./mobile/RoleTabs";
import { ThumbZone } from "./mobile/ThumbZone";
import { TouchLab } from "./mobile/TouchLab";
import { TransformExplorer } from "./mobile/TransformExplorer";
import { WidthLab } from "./mobile/WidthLab";

/**
 * Fundamentos › Móvil: cómo se extiende Vaho a iOS y Android sin dejar de ser Vaho. Se aprende
 * tocando: piezas vivas de la web y de la app, el dedo, el pulgar, el ancho y la letra. El plan
 * entero está en docs/MOVIL_PLAN.md; los gestos tienen su propia página.
 */

const TOKENS_CODE = `// apps/mobile lee los tokens de la web; no hay copia.
import { useVahoTheme } from "~/vaho/theme";

const theme = useVahoTheme();
theme.colors.primary;   // el mismo primario del preset activo
theme.radius.md;        // el mismo radio, en puntos
theme.duration.fast;    // el mismo tiempo de movimiento

// Y con clases: NativeWind usa los mismos nombres que Tailwind en la web.
<View className="rounded-lg bg-surface p-card" />`;

const SHARED_CODE = `// src/mobile-shared.json dice qué archivos de la web lee la app.
// Solo lógica pura: tokens, temas, registro de iconos, textos, permisos.
// mobileShared.test.ts falla si uno de ellos toca window, document o el DOM.
import { ICON_REGISTRY } from "@/icons/iconRegistry";
import { hasPermission } from "@/features/access/access";`;

const COMPACT_CODE = `// En la web, por debajo de 1024 px, la pieza se adapta sola: las pestañas del
// teléfono abajo, las listas en vez de tablas, los avisos arriba al centro,
// los campos a 16 px (Safari no hace zoom). Es el mismo corte que usa el marco.
import { useCompactViewport, COMPACT_MAX_WIDTH } from "@/lib/viewport";

// Con dedo (pointer: coarse), todo lo que se toca responde en 44 × 44 px
// aunque se vea más chico: un ::after invisible en globals.css. No hay que
// hacer nada en la pieza.`;

const SUMMARY = `Vaho en móvil (iOS, Android y web por debajo de 1024 px)
- Mismos tokens que la web; la app los lee, no los copia.
- Lo que se toca: 44 pt en iPhone, 48 dp en Android. Si se dibuja menor, hitSlop.
- Modal y cajón: hoja de abajo. Tabla: lista de filas. Fecha, menú y alerta: del sistema.
- La acción principal, abajo y a lo ancho; una sola en la cabecera y el resto en el «⋯».
- Todo gesto tiene su botón. La letra crece con el teléfono; el cuerpo, sin tope.
- De cuatro a cinco pestañas según el rol; lo demás, en «Más».`;

function Principles() {
  return (
    <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {PRINCIPLES.map((item) => (
        <li key={item.title} className="flex gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ThemaIcon name={item.icon} />
          </span>
          <span>
            <span className="block font-heading text-lg font-bold text-text-primary">{item.title}</span>
            <span className="mt-1 block text-[15px] leading-relaxed text-text-secondary">{item.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ── Qué hacer y qué no ─────────────────────────────────────────────────────────────────── */

const Bar = ({ children }: { children: React.ReactNode }) => (
  <span className="flex h-11 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">{children}</span>
);
const Small = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">{children}</span>
);

const CASES: readonly DosCase[] = [
  {
    title: "La acción, donde llega el pulgar",
    bad: {
      node: (
        <div className="flex w-60 flex-col gap-10 rounded-2xl border border-border/60 bg-card p-4 text-sm text-text-primary">
          <span className="flex items-center justify-between">
            Cobrar cita <Small>Cobrar</Small>
          </span>
          <span className="text-text-secondary">Total: $45.000</span>
        </div>
      ),
      note: "El botón está arriba, en la esquina más lejana de la mano.",
    },
    good: {
      node: (
        <div className="flex w-60 flex-col gap-5 rounded-2xl border border-border/60 bg-card p-4 text-sm text-text-primary">
          <span>Cobrar cita</span>
          <span className="text-text-secondary">Total: $45.000</span>
          <Bar>Cobrar $45.000</Bar>
        </div>
      ),
      note: "Abajo, a lo ancho y con lo que va a pasar escrito.",
    },
  },
  {
    title: "Una fila, no una tabla",
    bad: {
      node: (
        <div className="w-60 overflow-hidden rounded-2xl border border-border/60 bg-card p-3 text-[10px] text-text-secondary">
          <div className="grid w-[420px] grid-cols-5 gap-3">
            {["Cliente", "Última visita", "Barbero", "Celular", "Total", "Carlos Pérez", "3 de diciembre", "Andrés B.", "300 123 4567", "$45.000"].map((cell) => (
              <span key={cell}>{cell}</span>
            ))}
          </div>
        </div>
      ),
      note: "Hay que desplazarse de lado para leer una sola persona.",
    },
    good: {
      node: (
        <div className="flex w-60 items-center justify-between rounded-2xl border border-border/60 bg-card p-4 text-sm">
          <span>
            <span className="block font-semibold text-text-primary">Carlos Pérez</span>
            <span className="block text-text-muted">Hace 3 semanas</span>
          </span>
          <span className="tabular-nums text-text-primary">$45.000</span>
        </div>
      ),
      note: "Quién es, un dato para reconocerlo y la cifra. El resto está en su ficha.",
    },
  },
];

const CHECKS: readonly A11yCheck[] = [
  { id: "tacto", title: "Todo se toca con 44 o más", detail: "Lo pequeño lleva su blanco invisible y no se monta con el del vecino.", code: "hitSlop" },
  { id: "letra", title: "Se lee con la letra más grande", detail: "Nada se corta ni se sale; las filas crecen y lo que iba al lado baja.", code: "maxFontSizeMultiplier" },
  { id: "lector", title: "El lector lo cuenta en orden", detail: "Cada fila se oye en una frase y sus acciones están aparte.", code: "accessibilityActions" },
  { id: "gesto", title: "Hay un botón para cada gesto", detail: "Deslizar, mantener o arrastrar nunca son la única manera.", code: "RowActionMenu" },
  { id: "movimiento", title: "Respeta «Reducir movimiento»", detail: "Se va el recorrido; el resultado se ve igual.", code: "useReducedMotion" },
  { id: "bordes", title: "Nada queda bajo la cámara", detail: "Ni bajo la barra de inicio, ni detrás del teclado.", code: "useSafeAreaInsets" },
];

const GROUPS: DosGroup[] = [
  {
    id: "idea",
    label: "La idea",
    sections: [
      { id: "transforma", title: "Una pieza, dos formas", lead: "La misma pieza en la web y en la app. Las dos funcionan: úsalas.", content: <TransformExplorer /> },
      { id: "principios", title: "Es el mismo Vaho", lead: "Vaho llega a iPhone y Android con React Native y Expo. No es otro sistema: es este, en el teléfono.", content: <Principles /> },
      { id: "clases", title: "Cinco maneras de llegar", lead: "Cada pieza tiene una. El ancho de cada franja es cuántas piezas la usan.", content: <ClassExplorer /> },
    ],
  },
  {
    id: "telefono",
    label: "El teléfono",
    sections: [
      { id: "dedo", aliases: ["tacto"], title: "El tamaño del dedo", lead: "Lo que se ve puede ser pequeño. Lo que se toca, no.", content: <TouchLab /> },
      { id: "pulgar", title: "Hasta dónde llega el pulgar", lead: "Casi siempre se usa con una mano. Lo importante va donde no hay que estirarse.", content: <ThumbZone /> },
      { id: "roles", title: "Pestañas para cada rol", lead: "El menú lateral se vuelve de cuatro a cinco pestañas, con lo que esa persona hace cada día.", content: <RoleTabs /> },
      { id: "ancho", title: "La web también se adapta", lead: "Por debajo de 1024 px, la web decide lo mismo que la app. Mueve el ancho y mira qué cambia.", content: <WidthLab /> },
      {
        id: "gestos",
        title: "Los gestos y el movimiento",
        lead: "Deslizar, arrastrar, vibrar: es lo que más cambia al pasar al teléfono.",
        content: (
          <a
            href={routeToHash({ kind: "foundation", id: "gestures" })}
            className="group/link flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card/70 p-5 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-4">
              <Hand className="size-6 text-primary" aria-hidden />
              <span className="font-heading text-lg font-bold text-text-primary">Ver Gestos</span>
            </span>
            <ThemaIcon name="arrowRight" className="size-5 text-text-muted transition-transform group-hover/link:translate-x-1 motion-reduce:transition-none" />
          </a>
        ),
      },
    ],
  },
  {
    id: "mapa",
    label: "El mapa",
    sections: [
      { id: "piezas", title: "Todas las piezas", lead: "Un cuadro por pieza, con el color de su manera de llegar. Toca uno para saber qué cambia.", content: <PieceMap /> },
      { id: "paginas", title: "Qué cambia en cada página", lead: "Cada fundamento y cada guía tiene su parte «En móvil». Desde aquí llegas a todas.", content: <PageMap /> },
    ],
  },
  {
    id: "reglas",
    label: "Reglas",
    sections: [
      { id: "haz-y-evita", aliases: ["hacer"], title: "Haz y evita", content: <DosCompare cases={CASES} /> },
      {
        id: "mas-reglas",
        title: "Más reglas",
        content: (
          <Guidelines
            does={[
              "Usa la hoja, el menú y la fecha del sistema antes de dibujar los tuyos.",
              "Deja las acciones al alcance del pulgar: abajo, no en la cabecera.",
              "Vibra solo cuando algo pasó de verdad: guardar, fallar, elegir.",
              "Di qué falta cuando no hay conexión y deja ver lo ya cargado.",
            ]}
            donts={[
              "No copies un archivo de la web a la app: léelo de `src/` o súmalo a `mobile-shared.json`.",
              "No abras un modal centrado: sube una hoja.",
              "No preguntes por el ancho en una pantalla: la pieza ya se adapta por dentro.",
              "No pongas la atmósfera de marca detrás de los datos del día.",
            ]}
          />
        ),
      },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      { id: "letra-grande", title: "La letra de cada persona", lead: "Quien la necesita grande ya la puso en su teléfono. La app la respeta.", content: <LargeTextLab /> },
      { id: "antes-de-entregar", title: "Antes de entregar", content: <A11yChecklist checks={CHECKS} readyNote="Lista para probar en un teléfono de verdad." /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "tokens", title: "Los tokens", lead: "La app lee el CSS de la web convertido a JSON y lo resuelve por tema y modo.", content: <CodeCard code={TOKENS_CODE} language="tsx" /> },
      { id: "compartido", title: "Lo que se comparte", lead: "Solo archivos sin interfaz. Lo visual se escribe para cada plataforma.", content: <CodeCard code={SHARED_CODE} language="tsx" /> },
      { id: "pantalla-chica", title: "La web en pantalla chica", lead: "El corte se decide en un solo sitio.", content: <CodeCard code={COMPACT_CODE} language="tsx" /> },
    ],
  },
];

export function MobileFoundationPage() {
  return (
    <DosDocLayout
      title="Móvil"
      lead="Vaho en iPhone, en Android y en la web en pantalla chica: qué se queda igual, qué cambia de forma y por qué."
      chips={<DosChip>iPhone · Android · web chica</DosChip>}
      actions={<CopyAction text={SUMMARY} label="Copiar resumen" />}
      groups={GROUPS}
    />
  );
}
