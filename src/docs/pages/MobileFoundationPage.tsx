import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { allMobileInfo, CLASE_LABEL } from "../mobile/mobilePlatform";

/**
 * Fundamentos › Móvil: cómo se extiende Vaho a iOS y Android sin dejar de ser Vaho. Una sola app para
 * todos los roles (como la web), los mismos tokens leídos del mismo archivo y la misma decisión para la
 * app nativa y para la web en pantalla chica. El plan entero está en docs/MOVIL_PLAN.md.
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

const CLASES = [
  { id: "Igual en los dos", body: "La pieza se ve y se comporta igual: un badge, un avatar, una cifra. En la app se reescribe con React Native, con la misma API." },
  { id: "Se transforma", body: "La misma intención, otra forma: un modal es una hoja que sube, una tabla es una lista, un menú es una hoja de acciones." },
  { id: "La pinta el sistema", body: "iOS y Android ya tienen la pieza y la gente la conoce: fecha, hora, selector, alerta, compartir. Vaho la viste con su tema." },
  { id: "Solo web", body: "No tiene sentido en un teléfono (el editor de tablero, los atajos de teclado). En la web chica se esconde o se resume." },
  { id: "Solo móvil", body: "Nace para el teléfono: hápticos, deslizar una fila, tirar para actualizar, cámara, widget, Live Activity." },
];

function ClassCards() {
  const all = allMobileInfo();
  const count = (label: string) => all.filter((info) => CLASE_LABEL[info.clase] === label).length;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CLASES.map((clase) => (
        <li key={clase.id} className="rounded-2xl border border-border/60 bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-text-primary">{clase.id}</p>
            <DosChip>{`${count(clase.id)} piezas`}</DosChip>
          </div>
          <p className="mt-2 text-sm text-text-secondary">{clase.body}</p>
        </li>
      ))}
    </ul>
  );
}


const PRINCIPLES = [
  { title: "Una sola app", body: "La misma app para barberos, administradores y recepción. Lo que cambia es lo que cada rol puede ver y hacer, como en la web." },
  { title: "Los mismos fundamentos", body: "Color, tipografía, radio, espacio, movimiento e iconos salen de los mismos archivos que la web. Un cambio de tema llega a las dos." },
  { title: "Nativa donde importa", body: "Pestañas, hojas, menús, fechas y hápticos son los del sistema: la gente ya sabe usarlos y respetan la accesibilidad del teléfono." },
  { title: "Una decisión, dos lugares", body: "Lo que hace una pieza en el teléfono lo hace también la web en pantalla chica. Se decide una vez, en la matriz." },
];

export function MobileFoundationPage() {
  const groups: DosGroup[] = [
    {
      id: "idea",
      label: "La idea",
      sections: [
        {
          id: "principios",
          title: "Es el mismo Vaho",
          lead: "Vaho llega a iOS y Android con React Native y Expo. No es otro sistema: es este, en el teléfono.",
          content: (
            <ul className="grid gap-3 sm:grid-cols-2">
              {PRINCIPLES.map((p) => (
                <li key={p.title} className="rounded-2xl border border-border/60 bg-surface p-5 shadow-card">
                  <p className="text-sm font-semibold text-text-primary">{p.title}</p>
                  <p className="mt-1.5 text-sm text-text-secondary">{p.body}</p>
                </li>
              ))}
            </ul>
          ),
        },
        { id: "clases", title: "Cinco maneras de llegar", lead: "Cada pieza tiene una, y la ficha la cuenta en su pestaña Móvil.", content: <ClassCards /> },
      ],
    },
    {
      id: "codigo",
      label: "Código",
      sections: [
        { id: "tokens", title: "Los tokens", lead: "La app lee el CSS de la web convertido a JSON (formato DTCG) y lo resuelve por tema y modo.", content: <CodeCard code={TOKENS_CODE} language="tsx" /> },
        { id: "compartido", title: "Lo que se comparte", lead: "Solo archivos sin interfaz. Lo visual se escribe para cada plataforma.", content: <CodeCard code={SHARED_CODE} language="tsx" /> },
        { id: "pantalla-chica", title: "La web en pantalla chica", lead: "Por debajo de 1024 px, la web usa las mismas soluciones que la app.", content: <CodeCard code={COMPACT_CODE} language="tsx" /> },
      ],
    },
    {
      id: "reglas",
      label: "Reglas",
      sections: [
        {
          id: "hacer",
          title: "Qué hacer y qué no",
          content: (
            <Guidelines
              does={[
                "Usa la pieza del sistema (hoja, menú, fecha) antes de dibujar una propia.",
                "Deja las acciones al alcance del pulgar: abajo, no en la cabecera.",
                "Toca con 44 puntos de alto como mínimo.",
                "Usa un háptico solo cuando algo pasó de verdad: guardar, error, elegir.",
              ]}
              donts={[
                "No copies un archivo de la web a la app: léelo de src/ o súmalo a mobile-shared.json.",
                "No abras un modal centrado en el teléfono: sube una hoja.",
                "No metas una tabla ancha: conviértela en lista.",
                "No pongas la atmósfera de marca detrás de los datos del día.",
              ]}
            />
          ),
        },
      ],
    },
  ];
  return (
    <DosDocLayout
      title="Móvil"
      lead="Cómo se extiende Vaho a iOS y Android: una sola app para todos los roles, los mismos fundamentos y la misma decisión para la app y para la web en pantalla chica."
      chips={<DosChip>iOS · Android · web chica</DosChip>}
      groups={groups}
    />
  );
}
