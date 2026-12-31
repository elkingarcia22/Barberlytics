import { Guidelines } from "../../components/EntryVisuals";
import { MobileNotesSection } from "../../mobileNotes/MobileNotesSection";
import { A11yChecklist } from "../dos/contrastKit";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { RoleTabs } from "../mobile/RoleTabs";
import { AgendaSplit, NotOnPhone } from "./movil/MovilBits";
import { ACTION_PATTERNS, DATA_PATTERNS, FATES, HEADER_PATTERNS, MOVE_PATTERNS, MOVIL_SUMMARY, PIECE_CONTRACT, READY_CHECKS, SHEET_PATTERNS, SPACE_PATTERNS } from "./movil/movilData";

/**
 * Patrones › De la web al teléfono: qué se decide al llevar una pantalla al teléfono. Cómo se usa la app (dedo,
 * teclado, señal, lector) está en Fundamentos › Móvil; aquí van los patrones, con la pieza viva de cada lado.
 */
const GROUPS: DosGroup[] = [
  {
    id: "decidir",
    label: "Qué va",
    sections: [
      { id: "tiene-sentido", title: "¿Esta pieza tiene sentido en un teléfono?", lead: FATES.lead, content: <MobileNotesSection notes={FATES} /> },
      { id: "no-van", title: "Lo que no se lleva", lead: "Funciona con puntero y pantalla ancha. En el teléfono, su trabajo lo hace otra cosa.", content: <NotOnPhone /> },
    ],
  },
  {
    id: "pantalla",
    label: "La pantalla",
    sections: [
      { id: "cabecera", aliases: ["mas-acciones"], title: "La cabecera", lead: HEADER_PATTERNS.lead, content: <MobileNotesSection notes={HEADER_PATTERNS} /> },
      { id: "agenda", title: "Un caso completo: la agenda", lead: "En la web hay 28 controles arriba. En el teléfono, cada uno tiene su sitio.", content: <AgendaSplit /> },
      { id: "espacio", aliases: ["listas", "margen"], title: "El margen y las listas", lead: SPACE_PATTERNS.lead, content: <MobileNotesSection notes={SPACE_PATTERNS} /> },
      {
        id: "reglas-pantalla",
        title: "Haz y evita",
        content: (
          <Guidelines
            does={[
              "Pon una sola fila de control bajo la cabecera: la fecha, las pestañas o los filtros rápidos.",
              "Separa 8 lo que va junto, 16 los bloques y 32 las secciones.",
              "Pon el margen una vez, en la pantalla. La pieza no trae el suyo.",
              "Deja que el nombre ocupe hasta dos líneas: la insignia baja y solo se corta el detalle.",
              "Acorta un rótulo si no cabe, y que el lector de pantalla lo diga entero.",
            ]}
            donts={[
              "No cortes el título para que quepan los botones.",
              "No cortes la descripción con «…». Si solo repite el título, quítala.",
              "No metas una caja dentro de otra: si el bloque ya tiene borde, lo de adentro no.",
            ]}
          />
        ),
      },
    ],
  },
  {
    id: "menu",
    label: "Menú y acción",
    sections: [
      { id: "clipper", aliases: ["pestanas"], title: "Clipper, en el centro del menú", lead: "Siempre a la vista, donde llega el pulgar y sin tapar nada. Elige un rol y mira sus pestañas. En la app instalada aún no sale: falta conectarlo.", content: <RoleTabs /> },
      { id: "accion", title: "Dónde va la acción principal", lead: ACTION_PATTERNS.lead, content: <MobileNotesSection notes={ACTION_PATTERNS} /> },
      {
        id: "reglas-menu",
        title: "Haz y evita",
        content: (
          <Guidelines
            does={[
              "Abre Clipper sabiendo de qué pantalla viene la persona. Al volver, déjala donde estaba.",
              "Marca con un punto que Clipper respondió y no se ha leído.",
              "Pon las acciones en una fila, dentro de la pantalla: buscar, filtros, «⋮» y la principal a la derecha.",
            ]}
            donts={[
              "No pongas a Clipper en la cabecera ni en un botón flotante.",
              "No pases de cinco pestañas: lo demás va en «Más».",
              "No uses el botón redondo fuera de la agenda, ni para abrir un menú.",
            ]}
          />
        ),
      },
    ],
  },
  {
    id: "hojas",
    label: "Hojas",
    sections: [
      { id: "que-se-abre", title: "Qué se abre", lead: SHEET_PATTERNS.lead, content: <MobileNotesSection notes={SHEET_PATTERNS} /> },
      { id: "como-entra", aliases: ["navegacion", "descartar"], title: "Cómo entra", lead: MOVE_PATTERNS.lead, content: <MobileNotesSection notes={MOVE_PATTERNS} /> },
      {
        id: "reglas-hojas",
        title: "Haz y evita",
        content: (
          <Guidelines
            does={[
              "Deja un solo botón principal por hoja, en una línea. Si no cabe, acorta el texto.",
              "Abre una hoja para llenar algo y una pantalla para mirarlo.",
              "Reemplaza el primer paso por el segundo, con «Atrás».",
              "Pon el aviso en el cuerpo de la hoja, no entre los botones del pie.",
              "Enseña todas las opciones de un formulario, en varias líneas si hace falta.",
              "Deja cerrar deslizando. Con cambios sin guardar, la misma hoja pregunta antes.",
              "Sube un paso con cada «atrás» del teléfono: del cobro a la cita, y de la cita a la agenda.",
              "Conserva las filas marcadas si la persona cancela.",
              "Pon «Cancelar» a la izquierda en la app y a la derecha en la web, donde la izquierda es de «Volver».",
            ]}
            donts={[
              "No abras una hoja sobre otra. Solo la hoja de acciones sale encima: dura un toque.",
              "No pongas una alerta encima de una hoja: pregunta en su pie.",
              "No subas desde abajo lo que es bajar un nivel, ni metas de lado una tarea nueva.",
              "No pidas arrastrar con precisión: una cantidad se pone con − y +, o con tramos ya hechos.",
              "No escondas opciones de un formulario en una tira que se desliza.",
              "No dejes que «atrás» cierre una ventana mientras guarda.",
            ]}
          />
        ),
      },
    ],
  },
  {
    id: "datos",
    label: "Datos",
    sections: [
      { id: "leer-datos", aliases: ["graficas"], title: "Cifras y gráficas", lead: DATA_PATTERNS.lead, content: <MobileNotesSection notes={DATA_PATTERNS} /> },
      {
        id: "reglas-datos",
        title: "Haz y evita",
        content: (
          <Guidelines
            does={["Di lo que se hace con el dedo: «Toca para elegir una foto».", "Pasa una tabla a filas: quién es, la cifra principal a la derecha y las demás debajo.", "Escribe la cifra además de dibujarla."]}
            donts={["No enseñes atajos de teclado ni digas «arrastra aquí».", "No dejes una tabla que se desliza de lado.", "No repitas un color en dos partes del mismo reparto."]}
          />
        ),
      },
    ],
  },
  {
    id: "escribir",
    label: "Escribir una pieza",
    sections: [{ id: "contrato", title: "Cómo se escribe una pieza", lead: "Lo mismo se llama igual en todas: quien aprende una, sabe usar las demás.", content: <A11yChecklist checks={PIECE_CONTRACT} readyNote="La pieza se usa como las demás." /> }],
  },
  {
    id: "entregar",
    label: "Antes de entregar",
    sections: [{ id: "listo", title: "Se da por bueno cuando", lead: "Repásalo en la pantalla que vas a entregar.", content: <A11yChecklist checks={READY_CHECKS} readyNote="Lista para probar en un teléfono de verdad." /> }],
  },
];

export function MovilPage() {
  return (
    <DosDocLayout
      title="De la web al teléfono"
      lead="El teléfono no es la web más angosta. Una pantalla responde a una pregunta y ofrece una acción; lo demás está a un toque."
      chips={<DosChip>App · web por debajo de 1024 px</DosChip>}
      actions={<CopyAction text={MOVIL_SUMMARY} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
