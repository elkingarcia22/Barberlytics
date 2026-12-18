import { VahoMotionRow, type MotionBeat } from "./VahoMotionKit";
import { CondenseScene, FogScene, MirrorScene, PuffScene, TraceScene } from "./VahoMotionScenes";

/**
 * Los cinco movimientos de la marca que acompañan a «La entrada», cada uno con su mismo molde:
 * escenario, Reproducir, «A mano» y tres tiempos. Ninguno usa el fondo de vapor.
 */

const code = (text: string) => <code className="font-mono text-xs">{text}</code>;

const TRACE_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Prende la chispa", time: "0 – 0,6 s", body: "Un punto de luz en el vértice y unas brasas que saltan. Avisa de dónde va a nacer la V." },
  { from: 0.17, title: "Sube el trazo", time: "0,6 – 2,3 s", body: "Los dos brazos se dibujan a la vez desde la base. Cada punta lleva su luz y deja una estela de humo." },
  { from: 0.7, title: "La punta se evapora", time: "2,3 – 3,2 s", body: "Las luces se sueltan de las volutas y suben como hilos. El trazo se apaga arriba y queda el logo." },
];

export function VahoMotionTrace() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Trazo"
      durationMs={3200}
      beats={TRACE_BEATS}
      scene={TraceScene}
      note={<>Solo el isotipo. Para el arranque de la app, un estado vacío o la firma de un video corto. Es SVG: se ve nítido a cualquier tamaño desde {code("48px")}.</>}
    />
  );
}

const FOG_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Se empaña el espejo", time: "0 – 1,2 s", body: "El vaho sale del centro y cubre el escenario, con el color del tema." },
  { from: 0.34, title: "Un dedo dibuja la V", time: "1,2 – 2,5 s", body: "El trazo se abre paso de una voluta a la otra, borroso primero, y gotea por abajo como en un cristal mojado." },
  { from: 0.74, title: "Se aclara", time: "2,5 – 3,4 s", body: "El vaho se recoge alrededor de la V y desaparece. El isotipo queda nítido y quieto." },
];

export function VahoMotionFog() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Empañado"
      durationMs={3400}
      beats={FOG_BEATS}
      scene={FogScene}
      note="Solo el isotipo. Para esperas largas (una importación, un cierre de caja): cuenta de dónde viene el nombre sin una sola palabra."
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

const MIRROR_BEATS: readonly MotionBeat[] = [
  { from: 0, title: "El cristal empañado", time: "0 – 0,8 s", body: "El logo está ahí, pero detrás del vaho y con gotas en el cristal: se adivina." },
  { from: 0.2, title: "Pasa la toalla", time: "0,8 – 2,9 s", body: "Tres pasadas, de ida y vuelta, van dejando el cristal limpio franja a franja." },
  { from: 0.76, title: "Queda limpio", time: "2,9 – 4 s", body: "El vaho que queda se levanta y un brillo cruza el logo, ya nítido." },
];

export function VahoMotionMirror() {
  return (
    <VahoMotionRow
      label="Vaho, movimiento Espejo"
      durationMs={4000}
      beats={MIRROR_BEATS}
      scene={MirrorScene}
      note="Logo completo. Para el inicio de sesión o una pantalla que vuelve tras estar bloqueada: lo que estaba tapado se descubre."
    />
  );
}
