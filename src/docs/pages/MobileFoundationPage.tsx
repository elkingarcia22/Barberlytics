import { ThemaIcon } from "@/icons";
import type { GlyphIcon } from "@/icons/glyphs";
import { Hand } from "@/icons/glyphs/Hand";
import { Smartphone } from "@/icons/glyphs/Smartphone";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { routeToHash } from "../router";
import { A11yChecklist, type A11yCheck } from "./dos/contrastKit";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { AgendaPhone } from "./mobile/AgendaPhone";
import { KeyboardLab } from "./mobile/KeyboardLab";
import { LargeTextLab } from "./mobile/LargeTextLab";
import { LayerPicker } from "./mobile/LayerPicker";
import { LightLab } from "./mobile/LightLab";
import { OfflineLab } from "./mobile/OfflineLab";
import { PageMap } from "./mobile/PageMap";
import { PieceMap } from "./mobile/PieceMap";
import { PieceTour } from "./mobile/PieceTour";
import { ReaderLab } from "./mobile/ReaderLab";
import { RoleTabs } from "./mobile/RoleTabs";
import { ScreenAnatomy } from "./mobile/ScreenAnatomy";
import { SettingsLab } from "./mobile/SettingsLab";
import { ThumbZone } from "./mobile/ThumbZone";
import { TouchLab } from "./mobile/TouchLab";
import { MISTAKES } from "./mobile/usabilityData";
import { WaitLab } from "./mobile/WaitLab";
import { WidthLab } from "./mobile/WidthLab";

/**
 * Fundamentos › Móvil: cómo se usa la app en el teléfono y qué la hace fácil para todas las personas.
 * Se aprende tocando: piezas vivas de la app, el dedo, el teclado, la señal, el lector y la luz. Lo que
 * cambia entre la web y la app no va aquí: vive en cada ficha y en Paridad. El plan está en docs/MOVIL_PLAN.md.
 */

const TOKENS_CODE = `// apps/mobile lee los tokens de la web; no hay copia.
import { useVahoTheme } from "~/vaho/theme";

const theme = useVahoTheme();
theme.colors.primary;   // el mismo primario del preset activo
theme.radius.md;        // el mismo radio, en puntos
theme.duration.fast;    // el mismo tiempo de movimiento

// Y con clases: NativeWind usa los mismos nombres que Tailwind en la web.
<View className="rounded-lg bg-surface p-card" />`;

const MARGIN_CODE = `// La pantalla pone el margen; el bloque, su relleno. Los dos valen 16.
<ScrollView contentContainerClassName="gap-section p-page">
  <ListSection title="Sucursal">…</ListSection>
</ScrollView>

// Un estilo que solo se puede escribir en JavaScript:
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
<FlashList contentContainerStyle={{ paddingBottom: SCREEN_MARGIN }} … />

// npm run check avisa con «margen-suelto» si escribes px-4, mx-3
// o cualquier margen lateral con número en apps/mobile.`;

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

const SUMMARY = `La app de Vaho en el teléfono (iPhone y Android)
Uso
- Una tarea por pantalla. Arriba, lo que toca ahora; la acción principal, con color: en su icono, a la derecha, en una pantalla; a lo ancho, al pie de una hoja. Solo la agenda usa el botón redondo.
- Para pasar una pantalla de la web: guía «De la web al teléfono» (#/guides/movil).
- Ir a otro sitio: pantalla. Hacer algo y volver: hoja. Varias acciones: menú. Sin vuelta atrás: alerta. Ya pasó: aviso.
- De cuatro a cinco pestañas según el rol; lo demás, en «Más».
Usabilidad
- Lo que se toca: 44 pt en iPhone, 48 dp en Android. Si se dibuja menor, hitSlop.
- Tocar antes que escribir; si se escribe, el teclado de ese dato.
- Menos de 1 s, sin indicador; hasta 10 s, el botón dice qué hace; más, avance y permiso para irse.
- Sin conexión: lo que solo suma espera; cobrar y mover citas se apagan con el motivo.
- Si se puede deshacer, se hace y se ofrece «Deshacer». Si no, se pregunta antes.
Accesibilidad
- Cada fila se oye en una frase; sus botones van como acciones.
- La letra crece con el teléfono; el cuerpo, sin tope.
- La hora, el nombre y la cifra, en el texto principal: se leen a pleno sol.
- El estado se dice con texto, nunca solo con color.
- Todo gesto tiene su botón.`;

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
  { id: "nombre", title: "Todo botón de icono tiene nombre", detail: "Dice lo que hace, «Nueva cita», y no lo que se ve, «Más».", code: "accessibilityLabel" },
  { id: "cambios", title: "Lo que cambia se anuncia", detail: "Guardado, error, sin conexión: también se oye, una sola vez.", code: "announceForAccessibility" },
  { id: "error", title: "Un error lleva al campo", detail: "El foco va al primero que falla y su texto dice cómo arreglarlo.", code: "FormFocusScope" },
  { id: "color", title: "Nada se dice solo con color", detail: "Míralo en escala de grises: el estado se tiene que entender.", code: "StatusBadge" },
  { id: "contraste", title: "Se lee en la calle", detail: "4,5 a 1 como mínimo. Lo importante, en el texto principal.", code: "WCAG 1.4.3" },
  { id: "gesto", title: "Hay un botón para cada gesto", detail: "Deslizar, mantener o arrastrar nunca son la única manera.", code: "RowActionMenu" },
  { id: "movimiento", title: "Respeta «Reducir movimiento»", detail: "Se va el recorrido; el resultado se ve igual.", code: "useReducedMotion" },
  { id: "bordes", title: "Nada queda bajo la cámara", detail: "Ni bajo la barra de inicio, ni detrás del teclado.", code: "useSafeAreaInsets" },
];

/** Lleva a la página que cuenta ese tema entero. */
const PageLink = ({ href, icon: Icon, label }: { href: string; icon: GlyphIcon; label: string }) => (
  <a
    href={href}
    className="group/link flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card/70 p-5 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <span className="flex items-center gap-4">
      <Icon className="size-6 text-primary" aria-hidden />
      <span className="font-heading text-lg font-bold text-text-primary">{label}</span>
    </span>
    <ThemaIcon name="arrowRight" className="size-5 text-text-muted transition-transform group-hover/link:translate-x-1 motion-reduce:transition-none" />
  </a>
);

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Cómo se usa",
    sections: [
      { id: "momentos", aliases: ["principios"], title: "La agenda, por dentro", lead: "Así la ve Andrés, un barbero, entre un cliente y otro. Cada cosa va en su capa.", content: <AgendaPhone /> },
      { id: "partes", title: "Las partes de una pantalla", lead: "Cada cosa tiene su sitio, y siempre es el mismo. Así se usa sin pensar.", content: <ScreenAnatomy /> },
      { id: "que-se-abre", aliases: ["transforma", "clases"], title: "Qué se abre y cuándo", lead: "Empieza por lo que necesita la persona. Cuanto menos tape, antes vuelve a lo suyo.", content: <LayerPicker /> },
      { id: "de-la-web", title: "Pasar una pantalla de la web", lead: "Qué piezas van, a dónde se mueve cada control y dónde vive Clipper.", content: <PageLink href={routeToHash({ kind: "guide", id: "movil" })} icon={Smartphone} label="Ver De la web al teléfono" /> },
    ],
  },
  {
    id: "telefono",
    label: "El teléfono",
    sections: [
      { id: "dedo", aliases: ["tacto"], title: "El tamaño del dedo", lead: "Lo que se ve puede ser pequeño. Lo que se toca, no.", content: <TouchLab /> },
      { id: "pulgar", title: "Hasta dónde llega el pulgar", lead: "Casi siempre se usa con una mano. Lo importante va donde no hay que estirarse.", content: <ThumbZone /> },
      { id: "roles", title: "Pestañas para cada rol", lead: "El menú lateral se vuelve de cuatro a cinco pestañas, con lo que esa persona hace cada día.", content: <RoleTabs /> },
      {
        id: "gestos",
        title: "Los gestos y el movimiento",
        lead: "Deslizar, arrastrar, vibrar: es lo que más cambia al pasar al teléfono.",
        content: <PageLink href={routeToHash({ kind: "foundation", id: "gestures" })} icon={Hand} label="Ver Gestos" />,
      },
    ],
  },
  {
    id: "usabilidad",
    label: "Usabilidad",
    sections: [
      { id: "teclado", title: "Escribir lo menos posible", lead: "Cada dato abre su teclado, y lo que el teléfono ya sabe lo pone él.", content: <KeyboardLab /> },
      { id: "espera", title: "Que nunca parezca colgada", lead: "Lo que se ve depende de cuánto dura la espera.", content: <WaitLab /> },
      { id: "sin-conexion", title: "Cuando se va la señal", lead: "Usa los botones sin señal, enciende la conexión y mira qué pasa con lo pendiente.", content: <OfflineLab /> },
      { id: "errores", title: "Equivocarse sale barato", lead: "El dedo se va, la hoja se baja sola. Lo que importa es poder volver.", content: <PieceTour label="Tipos de error" stops={MISTAKES} /> },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      { id: "lector", title: "Usarla sin verla", lead: "El lector va parada por parada. Recorre la misma pantalla armada de dos maneras.", content: <ReaderLab /> },
      { id: "letra-grande", title: "La letra de cada persona", lead: "Quien la necesita grande ya la puso en su teléfono. La app la respeta.", content: <LargeTextLab /> },
      { id: "luz", title: "Leerla a pleno sol", lead: "El reflejo se come el contraste. Lo que ya era tenue es lo primero que se pierde.", content: <LightLab /> },
      { id: "ajustes", title: "Lo que la persona ya eligió", lead: "Los ajustes del teléfono valen en la app sin configurar nada. Enciéndelos y mira la pantalla.", content: <SettingsLab /> },
      { id: "antes-de-entregar", title: "Antes de entregar", lead: "Repásalo en un teléfono, con el lector encendido y la letra al máximo.", content: <A11yChecklist checks={CHECKS} readyNote="Lista para probar en un teléfono de verdad." /> },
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
              "No pidas escribir lo que se puede tocar: una hora, un servicio, una cantidad.",
              "No abras un modal centrado: sube una hoja.",
              "No dejes nada importante solo en un gesto, un color o una vibración.",
              "No pongas la atmósfera de marca detrás de los datos del día.",
            ]}
          />
        ),
      },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "tokens", title: "Los tokens", lead: "La app lee el CSS de la web convertido a JSON y lo resuelve por tema y modo.", content: <CodeCard code={TOKENS_CODE} language="tsx" /> },
      { id: "margen", title: "El margen", lead: "Lo pone la pantalla con una clase, nunca la pieza y nunca con un número.", content: <CodeCard code={MARGIN_CODE} language="tsx" /> },
      { id: "compartido", title: "Lo que se comparte", lead: "Solo archivos sin interfaz. Lo visual se escribe para cada plataforma.", content: <CodeCard code={SHARED_CODE} language="tsx" /> },
      {
        id: "ancho",
        aliases: ["pantalla-chica"],
        title: "La web en pantalla chica",
        lead: "Por debajo de 1024 px, la web decide lo mismo que la app. El corte vive en un solo sitio.",
        content: (
          <div className="flex flex-col gap-4">
            <WidthLab />
            <CodeCard code={COMPACT_CODE} language="tsx" />
          </div>
        ),
      },
    ],
  },
];

export function MobileFoundationPage() {
  return (
    <DosDocLayout
      title="Móvil"
      lead="Cómo se usa la app en el teléfono: con una mano, con prisa, a veces sin señal, y para todas las personas."
      chips={<DosChip>iPhone · Android</DosChip>}
      actions={<CopyAction text={SUMMARY} label="Copiar resumen" />}
      groups={GROUPS}
    />
  );
}
