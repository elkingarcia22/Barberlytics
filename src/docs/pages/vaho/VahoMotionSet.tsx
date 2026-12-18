import { VahoMotionRow, type MotionBeat } from "./VahoMotionKit";
import { CondenseScene, GridScene, PiecesScene, PuffScene, TraceScene } from "./VahoMotionScenes";

/**
 * Los cinco movimientos de la marca que acompañan a «La entrada», cada uno con su mismo molde:
 * escenario, Reproducir, «A mano» y tres tiempos. Ninguno usa el fondo de vapor.
 */

const code = (text: string) => <code className="font-mono text-xs">{text}</code>;

const TRACE_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Nace en el vértice", time: "0 – 0,3 s", body: "Una luz suave marca la base, de donde sale todo." },
  { from: 0.12, title: "Sube el trazo", time: "0,3 – 1,7 s", body: "Los dos brazos se dibujan a la vez hasta las volutas, con un punto de luz en cada punta." },
  { from: 0.74, title: "Se apaga arriba", time: "1,7 – 2,2 s", body: "Las puntas pierden fuerza y queda el logo, quieto." },
];

export function VahoMotionTrace() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Trazo"
      durationMs={2200}
      beats={TRACE_BEATS}
      scene={TraceScene}
      note={<>Solo el isotipo y lo más sencillo: sirve en pequeño, desde {code("48px")}. Para el arranque de la app o un estado vacío.</>}
    />
  );
}

const GRID_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Aparece la retícula", time: "0 – 0,9 s", body: "La cuadrícula de 8 sale del centro hacia los bordes: el suelo sobre el que se dibuja todo el sistema." },
  { from: 0.2, title: "Se construye la V", time: "0,9 – 2,5 s", body: "Se marcan los cinco nodos y los tiradores de las curvas, una guía fina los une y el trazo coge su grosor." },
  { from: 0.72, title: "La retícula se va en humo", time: "2,5 – 3,4 s", body: "La cuadrícula y los nodos se deshacen hacia arriba como vaho. Queda solo la marca." },
];

export function VahoMotionGrid() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Retícula"
      durationMs={3400}
      beats={GRID_BEATS}
      scene={GridScene}
      note="Solo el isotipo. Para presentar el sistema a quien diseña o programa: enseña que la marca está construida con sus propias reglas, y que la regla desaparece cuando ya hizo su trabajo."
    />
  );
}

const PUFF_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "La V se calienta", time: "0 – 0,9 s", body: "La base se enciende y un brillo recorre los dos brazos hacia arriba. La V respira un poco." },
  { from: 0.24, title: "Sale la bocanada", time: "0,9 – 2,6 s", body: "De cada voluta sube una columna de humo que se ensancha y se riza con el aire." },
  { from: 0.72, title: "Se disuelve", time: "2,6 – 3,6 s", body: "El humo se pierde hacia arriba. La V no se ha movido de su sitio." },
];

export function VahoMotionPuff() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Bocanada"
      durationMs={3600}
      beats={PUFF_BEATS}
      scene={PuffScene}
      note="Solo el isotipo, que ya está en pantalla. Para celebrar algo que salió bien (una publicación, un tema guardado): la marca suelta humo y sigue donde estaba."
    />
  );
}

const CONDENSE_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Vapor suelto", time: "0 – 1,2 s", body: "Gotas de todos los tamaños flotan por el escenario, sin forma." },
  { from: 0.28, title: "Cuaja en la V", time: "1,2 – 2,6 s", body: "Las gotas giran hacia el centro y se funden unas con otras, como el agua, hasta ser el trazo." },
  { from: 0.62, title: "Condensa el nombre", time: "2,6 – 4 s", body: "La V hace sitio y «vaho» sale letra a letra de una neblina, de borrosa a nítida." },
];

export function VahoMotionCondense() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Condensa"
      durationMs={4000}
      beats={CONDENSE_BEATS}
      scene={CondenseScene}
      note="Logo completo. Para la portada de una presentación o el inicio de un video: es la más larga y pide el escenario para ella sola."
    />
  );
}

const PIECES_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "La V se enciende", time: "0 – 0,6 s", body: "La base, donde viven los tokens, coge luz." },
  { from: 0.16, title: "El humo sale a construir", time: "0,6 – 2,4 s", body: "De las volutas salen hilos de humo, cada uno hacia un sitio distinto del escenario." },
  { from: 0.36, title: "Cuaja en piezas", time: "1,4 – 3,8 s", body: "Donde llega el humo queda una pieza: los colores, un botón, una tarjeta, la letra y un interruptor, con el tema activo." },
];

export function VahoMotionPieces() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Piezas"
      durationMs={3800}
      beats={PIECES_BEATS}
      scene={PiecesScene}
      note="El isotipo y el sistema. Es la idea de la marca puesta en movimiento: lo que se construye con Vaho sube a la pantalla como el vaho al espejo. Para la portada de la doc o una presentación del sistema."
    />
  );
}
