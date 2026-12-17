/** Las propuestas de icono de Vaho, con la idea detrás de cada una. */

export type VahoMarkId = "cristal" | "pixeles" | "bloques" | "trazo" | "empanada" | "reticula" | "capas" | "puntos" | "llaves" | "nodos" | "espejo" | "volutas" | "uve" | "aliento";

export interface VahoMarkInfo {
  id: VahoMarkId;
  name: string;
  idea: string;
  /** 1: solo vapor. 2: vapor + sistema. 3: la retícula que se evapora, trabajada. */
  round: 1 | 2 | 3;
}

export const VAHO_MARKS: readonly VahoMarkInfo[] = [
  { id: "cristal", round: 3, name: "Retícula de cristal", idea: "Tres piezas de cristal con brillo y filo de luz; de la cuarta solo queda la huella punteada y el vapor que se lleva. Premium, con profundidad." },
  { id: "pixeles", round: 3, name: "Se deshace en píxeles", idea: "Una retícula de 3×3 firme abajo que, hacia la esquina, se parte en piezas cada vez más pequeñas que salen volando. Es la más digital." },
  { id: "bloques", round: 3, name: "Bloques en 3D", idea: "Cuatro cubos en isométrico, con luz en la tapa y sombra en los lados. El de atrás ya no está: sube como vapor. Se lee como construcción." },
  { id: "trazo", round: 3, name: "Un solo trazo", idea: "Monolínea: la cuarta celda empieza igual que las otras y, a media vuelta, se suelta hacia arriba. Los puntos marcan la retícula. La más elegante." },
  { id: "empanada", round: 3, name: "Retícula empañada", idea: "La cuarta pieza sigue ahí, pero detrás de un vidrio con vaho: el dedo limpia una franja y resbalan gotas. Junta el espejo de la barbería y el sistema." },
  { id: "reticula", round: 2, name: "La retícula que se evapora", idea: "Cuatro piezas en retícula, y la cuarta ya es vapor. El sistema se arma con bloques; lo que construyes con él sube." },
  { id: "capas", round: 2, name: "Capas de vapor", idea: "Dos capas firmes, como los tokens y los componentes, y encima la que ya es vapor: la interfaz que se ve." },
  { id: "puntos", round: 2, name: "Puntos de la retícula", idea: "La rejilla de puntos del diseño, firme abajo; al subir, los puntos se achican y se mecen como vaho." },
  { id: "llaves", round: 2, name: "Vapor entre llaves", idea: "Las llaves del código con el vapor dentro: el sistema es código, y lo que guarda es la atmósfera de la casa." },
  { id: "nodos", round: 2, name: "Nodos que respiran", idea: "Un árbol de componentes: una raíz y dos ramas, y de cada rama sale vapor. Todo nace de la misma base." },
  { id: "espejo", round: 1, name: "Espejo empañado", idea: "El espejo de la barbería con el vaho que sube. Lo más literal: se entiende al primer vistazo." },
  { id: "volutas", round: 1, name: "Tres volutas", idea: "Solo el vapor, en tres trazos que suben a distinto ritmo. Abstracto y muy limpio en tamaños pequeños." },
  { id: "uve", round: 1, name: "La V que se evapora", idea: "La inicial del nombre, con los brazos que se deshacen en vapor. Funciona como monograma." },
  { id: "aliento", round: 1, name: "Aliento en el vidrio", idea: "Un círculo empañado con el trazo del dedo que lo limpia. La marca de alguien que estuvo ahí." },
];
