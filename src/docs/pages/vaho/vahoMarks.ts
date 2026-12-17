/** Las propuestas de icono de Vaho, con la idea detrás de cada una. */

export type VahoMarkId = "nodo-arbol" | "nodo-niveles" | "nodo-uve" | "nodo-rombo" | "nodo-anillos" | "uve-desvanece" | "uve-puntos" | "uve-capas" | "uve-voluta" | "uve-sello" | "tres" | "tres-plana" | "tres-linea" | "pila" | "capas-cristal" | "suben" | "particulas" | "ondas" | "cristal" | "pixeles" | "bloques" | "trazo" | "empanada" | "reticula" | "capas" | "puntos" | "llaves" | "nodos" | "espejo" | "volutas" | "uve" | "aliento";

export interface VahoMarkInfo {
  id: VahoMarkId;
  name: string;
  idea: string;
  /** 1: solo vapor. 2: vapor + sistema. 3: la retícula que se evapora, trabajada. 4: capas que se evaporan una tras otra. 5: la pila, simplificada para logo. 6: los nodos. 7: la V que se evapora. */
  round: 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

export const VAHO_MARKS: readonly VahoMarkInfo[] = [
  { id: "nodo-arbol", round: 6, name: "El árbol", idea: "Una raíz firme y dos ramas más pequeñas y claras. Lo mínimo: tres nodos y dos uniones." },
  { id: "nodo-niveles", round: 6, name: "Por niveles", idea: "Raíz firme, dos nodos con opacidad y cuatro hojas que ya son solo contorno. Cada nivel se evapora un poco más, como las capas." },
  { id: "nodo-uve", round: 6, name: "Nodos en V", idea: "Los nodos dibujan la V de Vaho: firme en el vértice y en contorno en las puntas. Junta los dos conceptos." },
  { id: "nodo-rombo", round: 6, name: "El rombo", idea: "Cuatro nodos en rombo: abajo firmes, arriba la unión punteada y el último nodo solo en contorno. Cerrado y equilibrado." },
  { id: "nodo-anillos", round: 6, name: "Anillos", idea: "Los nodos como anillos, la raíz con su centro, y arriba dos anillos punteados que ya se van. El más técnico." },
  { id: "uve-desvanece", round: 7, name: "La V que se desvanece", idea: "Un solo trazo grueso que se apaga hacia las puntas. La más simple: una letra y un degradado." },
  { id: "uve-puntos", round: 7, name: "La V en puntos", idea: "Firme en el vértice; los brazos siguen en puntos cada vez más pequeños y claros, como el vaho que se va." },
  { id: "uve-capas", round: 7, name: "La V en capas", idea: "Tres chevrones: el de abajo firme, el del medio con opacidad y el de arriba solo línea. La V y las tres capas en una." },
  { id: "uve-voluta", round: 7, name: "La V con voluta", idea: "Monolínea: cada brazo acaba en un rizo corto, el vapor reducido a un gesto. Elegante y con carácter." },
  { id: "uve-sello", round: 7, name: "El sello", idea: "La V calada en una placa del primario, que se pierde hacia arriba. Pensada para icono de app y avatar." },
  { id: "tres", round: 5, name: "Tres capas", idea: "La pila con lo justo: abajo la capa firme, con su canto; en medio la misma con opacidad; arriba solo el contorno punteado, la capa que ya se fue." },
  { id: "tres-plana", round: 5, name: "Tres capas, plana", idea: "Igual, sin el canto: tres rombos. Más plana y más limpia en tamaños pequeños, menos volumen." },
  { id: "tres-linea", round: 5, name: "Tres capas, línea continua", idea: "La de arriba en línea continua en vez de punteada: más firme a 16 px, aunque se pierde un poco el «se está yendo»." },
  { id: "pila", round: 4, name: "La pila que se evapora", idea: "Cuatro placas en 3D. La de abajo es firme; cada una de encima es más tenue y está más empañada, y de la última solo queda la huella y el humo." },
  { id: "capas-cristal", round: 4, name: "Capas de cristal", idea: "La misma pila en vidrio con brillo: abajo nítida, arriba cada vez más borrosa, como un espejo que se empaña de abajo arriba." },
  { id: "suben", round: 4, name: "Las capas que suben", idea: "Cada capa se separa más de la de abajo, se ladea y se aclara al irse, como si el vapor se las llevara. La que más movimiento tiene." },
  { id: "particulas", round: 4, name: "Capas en partículas", idea: "Barras planas: la de abajo entera, la siguiente se rompe por la punta, la otra queda a medias y la última ya son solo piezas en el aire." },
  { id: "ondas", round: 4, name: "De recta a voluta", idea: "La capa de abajo es una línea recta; cada una de encima ondula más, hasta que la última ya es una voluta de vapor. La más limpia." },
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
