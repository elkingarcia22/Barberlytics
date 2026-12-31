/**
 * La voz de Barberlytics, en un solo sitio: personalidad, tono por momento, gramática, vocabulario y
 * la revisión de un texto, en español (aquí) y en inglés (`voice.en.mjs`, con la misma forma; solo este
 * archivo lo importa). Lo que sí se dice (glosario, verbos de botón y textos de referencia) vive en
 * `voice.lexicon.mjs` y `voice.lexicon.en.mjs`. La leen cuatro consumidores y ninguno guarda su propia copia:
 *   - la doc (Fundamentos › Voz y tono, con su probador y su selector de idioma);
 *   - `npm run catalog`, que escribe `ai-tools/VOZ.md` y `ai-tools/VOICE.md` (publicados en `/vaho/`);
 *   - `npm run check`, que revisa con las reglas `voz/*` los catálogos de los dos idiomas;
 *   - `revisar_texto` del servidor MCP.
 * Investigación y decisiones: `docs/VOZ_Y_TONO.md`.
 */

import * as EN from "./voice.en.mjs";
import * as LEX from "./voice.lexicon.mjs";
import * as LEX_EN from "./voice.lexicon.en.mjs";

/** Una frase que lo resume todo: la usan la portada de la doc y el prompt. */
export const VOICE_SUMMARY =
  "Un colega de oficio que lleva bien las cuentas: tutea, habla de la barbería, da la cifra exacta y siempre dice lo siguiente que conviene hacer.";

export const VOICE_TEST =
  "¿Lo diría así un buen administrador de barbería, de pie junto a la caja, a un barbero que está atendiendo? Si suena a banco, a app de citas médicas o a vendedor, no es la voz.";

export const TRAITS = [
  {
    id: "oficio",
    name: "Del oficio",
    is: "Habla como un barbero con años de silla que también lleva el negocio. Dice cita, silla, corte, propina, turno. Tutea, de igual a igual.",
    isNot: "Compinche ni de barrio («parce», «bro», «crack»). Tampoco un consultor que habla de optimizar el embudo.",
    example: { before: "Optimiza la conversión de tu embudo de reservas.", after: "Llena los huecos del sábado con quien no vuelve hace un mes.", why: "Habla de sillas, huecos y clientes; no de embudos." },
  },
  {
    id: "cuentas",
    name: "Claro como una cuenta",
    is: "Da la cifra exacta y dice de dónde sale. Cuenta lo malo sin rodeos y lo bueno sin inflarlo.",
    isNot: "Frío ni contable. No esconde una mala semana ni la adorna.",
    example: { before: "¡Tus ingresos van geniales!", after: "Esta semana entraron $ 2.340.000, 8 % más que la anterior.", why: "La cifra exacta y contra qué se compara." },
  },
  {
    id: "adelante",
    name: "Siempre un paso adelante",
    is: "Cada aviso termina en lo siguiente que conviene hacer. Los logros se celebran con la cifra que los prueba.",
    isNot: "Motivación de póster («¡Eres increíble!»), presión ni culpa («Estás perdiendo clientes»).",
    example: { before: "Tienes 12 clientes inactivos.", after: "12 clientes no vuelven hace 45 días. ¿Les preparo un mensaje?", why: "Termina en lo siguiente que conviene hacer." },
  },
  {
    id: "breve",
    name: "Breve, que hay gente en la silla",
    is: "Una idea por frase, el verbo primero, lo importante al principio. Se lee entre corte y corte.",
    isNot: "Seco ni robótico: «Creado» no es una frase.",
    example: { before: "Se ha procedido a registrar de manera correcta la información de la cita en el sistema.", after: "Cita de Carlos guardada.", why: "Una idea, el verbo primero." },
  },
];

/**
 * El tono por momento. `warmth`, `energy` y `detail` van de 1 (bajo) a 3 (alto).
 * `exclaim` dice si ese momento admite «¡!».
 */
export const MOMENTS = [
  {
    id: "exito",
    name: "Éxito",
    reader: "Atendiendo, con prisa.",
    warmth: 2,
    energy: 1,
    detail: 1,
    exclaim: false,
    formula: "Qué quedó y con quién. Sin «¡!»: lo rutinario se confirma, no se celebra.",
    before: "Cita agendada",
    after: "Cita de Carlos agendada para las 3:30 p. m.",
  },
  {
    id: "error",
    name: "Error",
    reader: "Frustrado, con el cliente al frente.",
    warmth: 3,
    energy: 1,
    detail: 2,
    exclaim: false,
    formula: "Qué no pasó, por qué si se sabe y qué hacer. La culpa es nuestra («No pudimos»), nunca suya.",
    before: "Conflicto · Alguien más cambió este dato.",
    after: "Alguien cambió esto hace un momento · Recarga para ver la última versión.",
  },
  {
    id: "espera",
    name: "Espera",
    reader: "Mirando la pantalla.",
    warmth: 2,
    energy: 1,
    detail: 1,
    exclaim: false,
    formula: "Qué está pasando, en gerundio y con «…». Si tarda, cuánto falta.",
    before: "Calculando…",
    after: "Calculando a quién le llega…",
  },
  {
    id: "dinero",
    name: "Dinero",
    reader: "Atento y desconfiado.",
    warmth: 1,
    energy: 1,
    detail: 3,
    exclaim: false,
    formula: "La cifra exacta con el formato del país y de dónde sale. Nunca redondear ni adornar.",
    before: "Cobro registrado",
    after: "Cobro de $ 45.000 registrado · Efectivo",
  },
  {
    id: "no-vino",
    name: "Cliente que no vino",
    reader: "Molesto: perdió el turno.",
    warmth: 2,
    energy: 2,
    detail: 2,
    exclaim: false,
    formula: "El hecho, sin juzgar al cliente ni al barbero, y qué hacer para la próxima. Es un costo, no una culpa.",
    before: "Hubo 4 citas a las que no vino nadie: confirma a tiempo las de riesgo alto.",
    after: "4 clientes no vinieron esta semana. Confirmar un día antes las citas con riesgo ayuda a que no se repita.",
  },
  {
    id: "logro",
    name: "Logro del barbero",
    reader: "Orgulloso.",
    warmth: 3,
    energy: 3,
    detail: 2,
    exclaim: true,
    formula: "La cifra que lo prueba y lo que significa. Una exclamación, no tres.",
    before: "¡Meta cumplida!",
    after: "¡Meta cumplida! 120 servicios este mes, 14 más que en noviembre.",
  },
  {
    id: "ia",
    name: "Clipper",
    reader: "Curioso o con una duda.",
    warmth: 3,
    energy: 2,
    detail: 2,
    exclaim: false,
    formula: "Clipper habla en primera persona, dice de dónde sale cada dato, propone sin imponer y admite lo que no sabe.",
    before: "Ventas Bogotá está en 58 % de participación.",
    after: "Esta semana vinieron 38 clientes nuevos y 9 ya reservaron la segunda visita. ¿Les preparo un mensaje a los otros 29?",
  },
  {
    id: "vacio",
    name: "Vacío",
    reader: "Empezando, o sin datos todavía.",
    warmth: 3,
    energy: 2,
    detail: 2,
    exclaim: false,
    formula: "Por qué está vacío, qué lo llena y la acción. «Aún no», mejor que «No hay».",
    before: "No hay datos para mostrar",
    after: "Aún no hay citas este día · Cuando agendes una, aparece aquí.",
  },
  {
    id: "borrar",
    name: "Borrar",
    reader: "Dudando.",
    warmth: 1,
    energy: 1,
    detail: 2,
    exclaim: false,
    formula: "Pregunta con el verbo y el nombre, qué se pierde y un botón con el mismo verbo. Nunca «Sí» ni «Aceptar».",
    before: "¿Eliminar esta nota? · Aceptar",
    after: "¿Borrar esta nota? Se pierde lo que escribiste. · Borrar nota",
  },
  {
    id: "reserva",
    name: "Cliente que reserva",
    reader: "De paso, en el celular.",
    warmth: 3,
    energy: 2,
    detail: 2,
    exclaim: true,
    formula: "Habla la barbería, no Barberlytics: «Te esperamos». Datos exactos (servicio, barbero, día y hora) y cómo cambiar la cita.",
    before: "Su reserva ha sido registrada exitosamente.",
    after: "¡Listo, Andrés! Tu corte con Mateo quedó para el jueves a las 4:00 p. m. Te esperamos.",
  },
  {
    id: "boton",
    name: "Botón",
    reader: "A punto de tocarlo.",
    warmth: 2,
    energy: 2,
    detail: 1,
    exclaim: false,
    formula: "Verbo en infinitivo y objeto, 24 caracteres como máximo.",
    before: "Enviar recordatorio por SMS al cliente",
    after: "Enviar recordatorio",
  },
];

export const GRAMMAR = [
  { id: "tu", title: "Tú, siempre", body: "Con dueños, barberos y clientes. Nunca «usted», «vos» ni voseo.", bad: "Ingrese su celular", good: "Escribe tu celular" },
  { id: "quien", title: "Quién habla", body: "La plataforma dice «nosotros» solo para asumir un fallo («No pudimos guardar»). Clipper dice «yo». En la reserva, el «nosotros» es la barbería («Te esperamos»).", bad: "El sistema no pudo guardar la información", good: "No pudimos guardar la cita" },
  { id: "genero", title: "Género", body: "A quien lee no se le marca género: «Hola, Andrés» o «Te damos la bienvenida», no «Bienvenido». A un tercero se le nombra: «Llama a Carlos», no «Llámalo». Los roles en etiquetas van en genérico: «Barberos», «Clientes». Nada de @, x, e ni barras.", bad: "Bienvenido. Llámalo hoy", good: "Hola, Andrés. Llama a Carlos hoy" },
  { id: "cifras", title: "Cifras y dinero", body: "Siempre con `formatNumber` del idioma activo (`style: \"currency\"` para dinero): «$ 45.000», sin decimales en COP; «58 %» con espacio. Los números van en cifra, también del 1 al 9: «3 citas».", bad: "$45000.00", good: "$ 45.000" },
  { id: "fechas", title: "Fechas y horas", body: "Con `formatDate` y `formatRelativeTime`. Relativo hasta 6 días («mañana», «el jueves»), fecha corta desde ahí («23 dic»). Días y meses en minúscula; hora en 12 h con «a. m.» y «p. m.».", bad: "Jueves, 23 De Diciembre 15:30", good: "El jueves a las 3:30 p. m." },
  { id: "botones", title: "Botones", body: "Verbo en infinitivo y objeto, 24 caracteres como máximo: «Agendar cita». En una confirmación el botón repite el verbo de la pregunta («Borrar nota»), nunca «Sí», «Aceptar» ni «OK».", bad: "Aceptar", good: "Borrar nota" },
  { id: "mayusculas", title: "Mayúsculas y puntos", body: "Mayúscula solo al inicio («Promedio por visita»). Sin punto final en títulos, botones ni etiquetas; con punto en las frases de ayuda.", bad: "Promedio Por Visita.", good: "Promedio por visita" },
  { id: "exclamacion", title: "Exclamaciones", body: "Solo en logros y en la reserva del cliente. Una por mensaje.", bad: "¡¡Cita agendada!!", good: "Cita de Carlos agendada" },
  { id: "longitud", title: "Longitud", body: "Una idea por frase y 25 palabras como máximo. Título de aviso: 40 caracteres. Descripción: una frase, dos como mucho.", bad: "Para que el cliente reciba el recordatorio antes de la cita es necesario que confirmes su número de celular en la ficha y que actives los recordatorios en la configuración.", good: "Confirma el celular de Carlos. Así le llega el recordatorio." },
  { id: "sin-dato", title: "Nada vacío", body: "Una celda, una etiqueta o una comparación sin dato dice por qué, en una frase: «No aplica: en el teléfono no hay puntero». Nunca una raya sola, «N/A» ni el hueco en blanco: quien lee (o la IA que construye) no sabe si falta o si no existe.", bad: "—", good: "No aplica: la app no tiene tooltip" },
  { id: "emoji", title: "Emojis", body: "No en la interfaz. En los mensajes de la barbería a sus clientes los decide la barbería en su plantilla, y nunca en SMS.", bad: "Cita confirmada ✅🔥", good: "Cita confirmada" },
];

/**
 * Una palabra para cada cosa. `match` es la expresión que encuentra la que no va (sin distinguir
 * mayúsculas); `use` es la que va.
 */
export const VOCABULARY = [
  { use: "Borrar", instead: ["Eliminar", "Suprimir"], match: "\\b(eliminar|elimina|eliminado|eliminada|eliminados|eliminadas|suprimir)\\b", note: "«Quitar» saca algo de una lista sin destruirlo; «Archivar» lo oculta sin borrarlo." },
  { use: "Sucursal", instead: ["Sede", "Local"], match: "\\b(sede|sedes)\\b", note: "La del selector de la cabecera." },
  { use: "Cliente", instead: ["Usuario", "Consumidor"], match: "\\b(usuario|usuarios|consumidor|consumidores)\\b", note: "«Usuario» no se usa para personas." },
  { use: "Equipo, barbero", instead: ["Staff", "Empleado"], match: "\\b(staff|empleado|empleados)\\b", note: "" },
  { use: "No vino", instead: ["No-show", "No asistió"], match: "\\b(no-show|no show|no asistió)\\b", note: "«Inasistencias» se admite en métricas y ajustes." },
  { use: "Comentarios", instead: ["Feedback"], match: "\\bfeedback\\b", note: "" },
  { use: "Enlace", instead: ["Link"], match: "\\blinks?\\b", note: "" },
  { use: "Correo", instead: ["Email", "E-mail"], match: "\\b(e-?mails?)\\b", note: "«Correo electrónico» solo en la etiqueta de un formulario largo." },
  { use: "Inténtalo de nuevo", instead: ["Reintentar", "Inténtalo otra vez", "Vuelve a intentarlo"], match: "\\b(reintentar|inténtalo otra vez|vuelve a intentarlo)\\b", note: "En un botón: «Intentar de nuevo»." },
  { use: "Agendar", instead: ["Programar cita", "Bookear"], match: "\\b(bookear|programar (una )?cita)\\b", note: "" },
  { use: "Promedio por visita", instead: ["Ticket promedio"], match: "\\bticket promedio\\b", note: "Se entiende sin haber trabajado en ventas." },
];

/** Lo que no se escribe nunca, con el motivo. */
export const BANNED = [
  { group: "Palabras de máquina", reason: "Habla la máquina, no la barbería. Di qué pasó y qué hacer.", words: ["inválido", "inválida", "inválidos", "inválidas", "conflicto", "error del servidor", "solicitud", "solicitudes", "parámetro", "exitosamente", "correctamente", "con éxito", "procesando", "respuesta inesperada"] },
  { group: "Muletillas", reason: "Rellenan sin decir nada o le restan importancia a lo que cuesta.", words: ["ups", "oops", "simplemente", "solo tienes que", "fácil"] },
  { group: "Jerga regional", reason: "La voz es del oficio, no de barrio.", words: ["parce", "bro", "crack", "chimba", "bacano"] },
  { group: "Presión y culpa", reason: "La voz acompaña; no asusta ni regaña.", words: ["estás perdiendo", "vas perdiendo", "no te lo pierdas", "última oportunidad", "deberías"] },
  { group: "Usted", reason: "Se tutea siempre.", words: ["usted", "ingrese", "seleccione", "haga clic"] },
  { group: "Clipper", reason: "Clipper no se disculpa por ser una IA ni sobreactúa.", words: ["como modelo de lenguaje", "soy solo una ia", "claro que sí"] },
];

const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Límite de palabra que entiende acentos y eñes (el `\b` de JavaScript no). */
const bounded = (source) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${source.replace(/\\b/g, "")})(?![\\p{L}\\p{N}])`, "giu");

export const BUTTON_MAX = 24;
/** Un texto que es solo un hueco: una raya, «N/A», «No aplica» sin motivo o «Igual» sin decir a qué. */
const EMPTY_VALUE = /^\s*(?:[—–-]+|n\/?a|no aplica|not applicable|igual|same)\.?\s*$/iu;
const SENTENCE_MAX = 25;
const EMOJI = /\p{Extended_Pictographic}/u;
/** «cita(s)», «appointment(s)»: el plural va en la variante `_plural` de la clave. */
const HAND_PLURAL = /\p{L}+\((?:s|es)\)/giu;

/** Las reglas del español que dependen del idioma; las del inglés viven en `voice.en.mjs` con la misma forma. */
const RULES_ES = {
  formalGroup: "Usted",
  genderedThird: /(?<![\p{L}])(llámalo|escríbele a él|pídele al dueño|avísale a él|bienvenido)(?![\p{L}])/giu,
  inclusiveMarks: /\p{L}+(?:@(?![\p{L}\p{N}])|\/as?(?![\p{L}])|\((?:a|as)\))/giu,
  /** «Por favor» se admite solo con el cliente que reserva; por eso no está en `BANNED`. */
  please: /(?<![\p{L}])por\s+favor(?![\p{L}])/giu,
  exclaim: "¡",
  confirmWords: /^(sí|si|aceptar|ok|okay|de acuerdo|vale)$/i,
  isVerb: (word) => /(ar|er|ir)$/i.test(word),
  confirmInDelete: /(?<![\p{L}])aceptar(?![\p{L}])/iu,
  msg: {
    vocabulary: (found, use, note) => `«${found}» → «${use}».${note ? ` ${note}` : ""}`,
    glossary: (found, term, note) => `«${found}» → «${term}» (glosario). ${note}`,
    verb: (found, use, when) => `«${found}» no es el verbo del banco: «${use}» (${when.charAt(0).toLowerCase()}${when.slice(1).replace(/\.$/, "")}).`,
    formal: (found, reason) => `«${found}»: ${reason} («Escribe tu celular», no «Ingrese su celular»).`,
    banned: (found, group, reason) => `«${found}» (${group.toLowerCase()}): ${reason}`,
    gender: (found) => `«${found}» supone el género: nombra a la persona o reformula («Hola, {name}», «Llama a {client}»).`,
    marks: (found) => `«${found}»: sin @, x ni barras. Reformula con un genérico («la clientela», «quien atiende»).`,
    emoji: "Sin emojis en la interfaz.",
    handPlural: (found) => `«${found}»: el plural va en la variante \`_plural\` de la clave («1 cita», «3 citas»), no entre paréntesis.`,
    please: (found) => `«${found}» (muletillas): en la plataforma se pide sin rodeos; «por favor» queda para el cliente que reserva.`,
    exclaimMany: (count) => `${count} exclamaciones: una por mensaje como mucho.`,
    exclaimMoment: (name) => `En «${name}» no va «¡!»: solo en logros y en la reserva.`,
    longSentence: (count) => `Una frase de ${count} palabras: 25 como máximo. Pártela.`,
    longButton: (length, max) => `${length} caracteres: un botón tiene ${max} como máximo.`,
    genericButton: "«Sí», «Aceptar» u «OK» no dicen qué pasa: repite el verbo de la pregunta.",
    notVerb: (word) => `«${word}» no es un verbo en infinitivo: «Agendar cita», no «Nueva cita».`,
    period: "Un botón no lleva punto final.",
    deleteButton: "El botón repite el verbo de la pregunta («Borrar nota»); nunca dice «Aceptar».",
    emptyValue: (found) => `«${found}» no dice nada: si el dato no aplica, di por qué («No aplica: en el teléfono no hay puntero»).`,
  },
};

/**
 * Qué reglas bloquean (error) y cuáles solo avisan, en los dos idiomas. Bloquea lo que no tiene
 * discusión: el «usted» (en inglés, el registro rígido: `formal`), un botón que no dice qué hace o que no
 * cabe y los emojis. Lo demás pide criterio y se queda en aviso.
 */
export const BLOCKING_RULES = ["usted", "boton-generico", "boton-largo", "emoji"];

/**
 * Excepciones con nombre: una palabra que la voz no usa, admitida solo en unas claves y por una razón.
 * El check, el MCP, la doc y el prompt las leen; nunca se apaga una regla entera.
 */
export const VOICE_EXCEPTIONS = [
  { keys: "^customers\\.(privacy\\.|action\\.privacyRequests$)", allow: ["solicitud", "solicitudes"], reason: "En Privacidad «solicitud» es el término de la Ley 1581 (habeas data): así lo nombra la ley y así lo busca el cliente." },
];

/** Cada idioma con su voz completa. Los ids de rasgos, momentos y reglas son los mismos en los dos. */
export const VOICES = {
  es: { locale: "es", summary: VOICE_SUMMARY, test: VOICE_TEST, traits: TRAITS, moments: MOMENTS, grammar: GRAMMAR, vocabulary: VOCABULARY, banned: BANNED, exceptions: VOICE_EXCEPTIONS, rules: RULES_ES, glossaryGroups: LEX.GLOSSARY_GROUPS, glossary: LEX.GLOSSARY, verbs: LEX.VERBS, references: LEX.REFERENCES },
  en: { locale: "en", summary: EN.SUMMARY, test: EN.TEST, traits: EN.TRAITS, moments: EN.MOMENTS, grammar: EN.GRAMMAR, vocabulary: EN.VOCABULARY, banned: EN.BANNED, exceptions: EN.EXCEPTIONS, rules: EN.RULES, glossaryGroups: LEX_EN.GLOSSARY_GROUPS, glossary: LEX_EN.GLOSSARY, verbs: LEX_EN.VERBS, references: LEX_EN.REFERENCES },
};
export const VOICE_LOCALES = Object.keys(VOICES);

/** La voz de un idioma; el español si no se conoce. */
export function voiceFor(locale = "es") {
  return VOICES[locale] ?? VOICES.es;
}

/** El idioma de un catálogo por su nombre: `en.ts` y `*.en.ts` son inglés; lo demás, español. */
export function localeForFile(file = "") {
  return /(^|[/.])en\.ts$/.test(file) ? "en" : "es";
}

/**
 * Un verbo que no va, con el que sí: `"Eliminar"` remite al de la entrada; `{ word, use }` a otro de sus
 * `also` («Inactivar» → «Desactivar», no «Quitar»).
 */
function avoidedVerb(verb, item) {
  if (typeof item === "string") return [item.toLowerCase(), { use: verb.use, when: verb.when }];
  const target = verb.also.find((other) => other.verb === item.use);
  return [item.word.toLowerCase(), { use: item.use, when: target?.when ?? verb.when }];
}

/** Las expresiones de cada idioma, compiladas una vez. */
const COMPILED = Object.fromEntries(
  Object.entries(VOICES).map(([locale, voice]) => [
    locale,
    {
      vocabulary: voice.vocabulary.map((entry) => ({ entry, re: bounded(entry.match) })),
      glossary: voice.glossary.filter((entry) => entry.match).map((entry) => ({ entry, re: bounded(entry.match) })),
      /** Cada verbo que no va en un botón, en minúsculas, con la entrada del banco que dice cuál sí. */
      verbsToAvoid: new Map(voice.verbs.flatMap((verb) => verb.avoid.map((item) => avoidedVerb(verb, item)))),
      banned: voice.banned.flatMap((group) => group.words.map((word) => ({ group, re: bounded(escape(word).replace(/\s+/g, "\\s+")) }))),
      exceptions: voice.exceptions.map((exception) => ({ keys: new RegExp(exception.keys), allow: new Set(exception.allow.map((word) => word.toLowerCase())) })),
    },
  ])
);

/** Dónde explica la doc cada regla: la sección de `/docs#/foundations/voice`. */
export const RULE_GUIDE = {
  vocabulario: { section: "palabras", label: "Vocabulario › Una palabra para cada cosa" },
  glosario: { section: "glosario", label: "Vocabulario › Glosario del oficio" },
  verbo: { section: "verbos", label: "Vocabulario › Verbos de botón" },
  "palabra-vetada": { section: "prohibidas", label: "Vocabulario › Lo que no se escribe" },
  usted: { section: "reglas", label: "Gramática › Tú, siempre" },
  genero: { section: "reglas", label: "Gramática › Género" },
  emoji: { section: "reglas", label: "Gramática › Emojis" },
  "sin-dato": { section: "reglas", label: "Gramática › Nada vacío" },
  exclamacion: { section: "reglas", label: "Gramática › Exclamaciones" },
  "frase-larga": { section: "reglas", label: "Gramática › Longitud" },
  "plural-a-mano": { section: "reglas", label: "Gramática › Cifras y dinero" },
  "boton-largo": { section: "reglas", label: "Gramática › Botones" },
  "boton-generico": { section: "reglas", label: "Gramática › Botones" },
  "boton-verbo": { section: "reglas", label: "Gramática › Botones" },
  puntuacion: { section: "reglas", label: "Gramática › Botones" },
  borrar: { section: "momentos", label: "Tono por momento › Borrar" },
};

/** El último tramo de la clave dice que el texto acompaña a algo, no que sea un botón. */
const NOT_A_LABEL = /^(title|hint|description|body|aria|lead|note|caption|help|tooltip|summary|kicker)$|(Blocked|Reason|Hint|Title|Description|Aria)$/;

/**
 * El momento de un texto según su clave de catálogo y el archivo donde vive, para que el check revise
 * cada texto como lo que es. Devuelve `undefined` cuando la clave no lo dice. Vale para los dos idiomas.
 */
export function momentForKey(key, file = "") {
  const parts = String(key).replace(/_plural$/, "").split(".");
  const last = parts.at(-1) ?? "";
  if (file.includes("/i18n/booking/")) return "reserva";
  if (parts[0] === "clipper") return "ia";
  if (/(error|failed)/i.test(last)) return "error";
  if (/^empty/i.test(last)) return "vacio";
  if (/^(remove|delete)(Title|Hint|Body|Confirm|Description)$/.test(last) || /^confirm(Delete|Remove)/.test(last)) return "borrar";
  if (/^(saved|created|removed|deleted|sent|copied|updated)$/.test(last)) return "exito";
  if (/^loading/i.test(last)) return "espera";
  if (parts.slice(0, -1).some((part) => /^(action|actions|cta|button|buttons)$/.test(part)) && !NOT_A_LABEL.test(last)) return "boton";
  return undefined;
}

/**
 * Revisa un texto de catálogo: deduce el idioma del archivo y el momento de la clave, quita lo que una
 * excepción admite y le pone a cada hallazgo su nivel (`BLOCKING_RULES`) y la sección de la doc que lo explica.
 */
export function reviewEntry(key, text, { file = "", locale = localeForFile(file) } = {}) {
  const moment = momentForKey(key, file);
  const allowed = (COMPILED[locale] ?? COMPILED.es).exceptions.filter((item) => item.keys.test(key));
  const value = String(text ?? "");
  return reviewText(value, { moment, locale })
    .filter((finding) => !allowed.some((item) => item.allow.has(value.slice(finding.at, finding.at + finding.length).toLowerCase())))
    .map((finding) => ({ ...finding, moment, level: BLOCKING_RULES.includes(finding.rule) ? "error" : "aviso", guide: RULE_GUIDE[finding.rule] }));
}

/**
 * Revisa un texto contra la voz de su idioma (`locale`, español por omisión). `moment` (un id de
 * `MOMENTS`) afina las reglas que dependen del momento: exclamaciones, botones y confirmaciones. Devuelve
 * los hallazgos en el orden del texto.
 */
export function reviewText(text, { moment, locale = "es" } = {}) {
  const voice = voiceFor(locale);
  const { rules } = voice;
  const { msg } = rules;
  const compiled = COMPILED[voice.locale];
  const findings = [];
  const add = (rule, message, at = 0, level = "aviso", length = 0) => findings.push({ rule, message, at, length, level });
  const value = String(text ?? "");
  // Lo que va entre llaves es una variable ({link}, {name}) y lo que va entre `comillas de código`, un nombre del código: no es voz. Se tapa con espacios para no mover las posiciones.
  const prose = value.replace(/\{[^{}]*\}|`[^`]*`/g, (slot) => " ".repeat(slot.length));

  for (const { entry, re } of compiled.vocabulary) for (const match of prose.matchAll(re)) add("vocabulario", msg.vocabulary(match[0], entry.use, entry.note), match.index, "aviso", match[0].length);
  for (const { entry, re } of compiled.glossary) {
    if (entry.platformOnly && moment === "reserva") continue;
    for (const match of prose.matchAll(re)) add("glosario", msg.glossary(match[0], entry.term, entry.notThis ?? entry.use), match.index, "aviso", match[0].length);
  }
  for (const { group, re } of compiled.banned)
    for (const match of prose.matchAll(re)) {
      if (group.group === rules.formalGroup) add("usted", msg.formal(match[0], group.reason), match.index, "error", match[0].length);
      else add("palabra-vetada", msg.banned(match[0], group.group, group.reason), match.index, "aviso", match[0].length);
    }
  for (const match of prose.matchAll(rules.genderedThird)) add("genero", msg.gender(match[0]), match.index, "aviso", match[0].length);
  for (const match of prose.matchAll(rules.inclusiveMarks)) add("genero", msg.marks(match[0]), match.index, "aviso", match[0].length);
  if (EMOJI.test(value)) add("emoji", msg.emoji, value.search(EMOJI), "error");
  for (const match of prose.matchAll(HAND_PLURAL)) add("plural-a-mano", msg.handPlural(match[0]), match.index, "aviso", match[0].length);
  if (moment !== "reserva") for (const match of prose.matchAll(rules.please)) add("palabra-vetada", msg.please(match[0]), match.index, "aviso", match[0].length);

  if (EMPTY_VALUE.test(value)) add("sin-dato", msg.emptyValue(value.trim()), 0);

  const exclamations = value.split(rules.exclaim).length - 1;
  const momentInfo = voice.moments.find((item) => item.id === moment);
  if (exclamations > 1) add("exclamacion", msg.exclaimMany(exclamations), value.indexOf(rules.exclaim));
  else if (exclamations === 1 && momentInfo && !momentInfo.exclaim) add("exclamacion", msg.exclaimMoment(momentInfo.name), value.indexOf(rules.exclaim));

  for (const sentence of value.split(/(?<=[.?!…])\s+|\s+(?=• )/)) {
    const count = sentence.split(/\s+/).filter(Boolean).length;
    if (count > SENTENCE_MAX) add("frase-larga", msg.longSentence(count), value.indexOf(sentence));
  }

  if (moment === "boton") {
    if (value.length > BUTTON_MAX) add("boton-largo", msg.longButton(value.length, BUTTON_MAX), 0, "error");
    const first = value.trim().split(/\s+/)[0] ?? "";
    if (rules.confirmWords.test(value.trim())) add("boton-generico", msg.genericButton, 0, "error");
    else if (first && rules.isVerb && !rules.isVerb(first)) add("boton-verbo", msg.notVerb(first));
    const words = value.trim().split(/\s+/);
    const opening = [words.slice(0, 2).join(" "), first].find((candidate) => compiled.verbsToAvoid.has(candidate.toLowerCase()));
    // Si el vocabulario o el glosario ya marcaron esa palabra («Reintentar», «Pagar cita»), no se dice dos veces.
    if (opening && !findings.some((finding) => finding.at === 0 && (finding.rule === "vocabulario" || finding.rule === "glosario"))) {
      const verb = compiled.verbsToAvoid.get(opening.toLowerCase());
      add("verbo", msg.verb(opening, verb.use, verb.when), 0, "aviso", opening.length);
    }
    if (/\.$/.test(value.trim())) add("puntuacion", msg.period);
  } else if (moment === "borrar" && rules.confirmInDelete.test(value)) {
    add("borrar", msg.deleteButton);
  }

  return findings.sort((a, b) => a.at - b.at);
}

/** Lo que cambia de un idioma a otro en el prompt y en la guía en Markdown. */
const COPY = {
  es: {
    intro: "Escribes los textos de Barberlytics, la plataforma que hace crecer barberías y barberos. Una sola voz en toda la plataforma: ",
    traits: "Rasgos (lo que es / lo que no es):",
    isNot: "No es:",
    grammar: "Gramática:",
    no: "No",
    yes: "Sí",
    vocabulary: "Vocabulario (usa la de la izquierda):",
    instead: (words) => `no ${words.join(" ni ")}`,
    never: "Nunca escribas: ",
    glossary: "Glosario del oficio (qué significa cada palabra y cuándo va):",
    glossaryNot: "Ojo:",
    glossaryAvoid: "no",
    verbs: "Verbos de botón (el primero es el de siempre):",
    references: "Textos reales del catálogo que puedes imitar:",
    exceptions: "Excepciones (solo en esas claves):",
    checklist: "Antes de responder, revisa: ¿tutea?, ¿una idea por frase?, ¿dice qué hacer después?, ¿cifras con formato?, ¿ninguna palabra vetada?",
    moment: "momento",
    before: "Antes",
    after: "Después",
    why: "Por qué",
  },
  en: {
    intro: "You write the copy for Barberlytics, the platform that helps barbershops and barbers grow. One voice across the whole platform: ",
    traits: "Traits (what it is / what it isn't):",
    isNot: "It isn't:",
    grammar: "Grammar:",
    no: "No",
    yes: "Yes",
    vocabulary: "Vocabulary (use the one on the left):",
    instead: (words) => `not ${words.join(" or ")}`,
    never: "Never write: ",
    glossary: "Trade glossary (what each word means and when it goes):",
    glossaryNot: "Careful:",
    glossaryAvoid: "not",
    verbs: "Button verbs (the first one is the usual):",
    references: "Real catalog copy you can imitate:",
    exceptions: "Exceptions (only in those keys):",
    checklist: "Before you answer, check: does it talk to «you» directly? One idea per sentence? Does it say what to do next? Formatted numbers? No banned words?",
    moment: "moment",
    before: "Before",
    after: "After",
    why: "Why",
  },
};

/** Un verbo del banco que no va, escrito para leer: «Inactivar (→ Desactivar)». */
const avoidWord = (item) => (typeof item === "string" ? item : `${item.word} (→ ${item.use})`);
/**
 * Los que no van, para leer: sin los que también figuran en `also` («Pagar» no va en un botón de la
 * plataforma, pero sí con el cliente: ya lo dice su `when`).
 */
const avoidList = (verb) => verb.avoid.filter((item) => !verb.also.some((other) => other.verb === (typeof item === "string" ? item : item.word))).map(avoidWord);

/** Un término del glosario en una línea del prompt. */
function glossaryLine(g, c) {
  const parts = [`- ${g.term}: ${g.means} ${g.use}`];
  if (g.notThis) parts.push(`${c.glossaryNot} ${g.notThis}`);
  if (g.avoid?.length) parts.push(`(${c.glossaryAvoid} ${g.avoid.join(", ")})`);
  return parts.join(" ");
}

/**
 * Las reglas como prompt de sistema: lo que se pega antes de pedirle a una IA que escriba o reescriba un
 * texto. `locale` elige el idioma en que va a escribir.
 */
export function voicePrompt(locale = "es") {
  const voice = voiceFor(locale);
  const c = COPY[voice.locale];
  return [
    "<instructions>",
    c.intro + voice.summary,
    "",
    c.traits,
    ...voice.traits.map((t) => `- ${t.name}: ${t.is} ${c.isNot} ${t.isNot}`),
    "",
    c.grammar,
    ...voice.grammar.map((g, i) => `${i + 1}. ${g.title}. ${g.body} ${c.no}: «${g.bad}». ${c.yes}: «${g.good}».`),
    "",
    c.vocabulary,
    ...voice.vocabulary.map((v) => `- ${v.use}, ${c.instead(v.instead)}.${v.note ? ` ${v.note}` : ""}`),
    "",
    c.never + voice.banned.flatMap((b) => b.words).join(", ") + ".",
    "",
    c.glossary,
    ...voice.glossary.map((g) => glossaryLine(g, c)),
    "",
    c.verbs,
    ...voice.verbs.map((v) => `- ${v.action}: ${[`${v.use} (${v.when})`, ...v.also.map((a) => `${a.verb} (${a.when})`)].join(" · ")}${avoidList(v).length > 0 ? `; ${c.glossaryAvoid} ${avoidList(v).join(", ")}` : ""}.`),
    ...(voice.exceptions.length > 0 ? ["", c.exceptions, ...voice.exceptions.map((e) => `- ${e.allow.map((word) => `«${word}»`).join(", ")} (${e.keys}): ${e.reason}`)] : []),
    "",
    c.checklist,
    "</instructions>",
    "",
    "<examples>",
    ...voice.moments.map((m) => `<example ${c.moment}="${m.name}">\n${c.before}: ${m.before}\n${c.after}: ${m.after}\n${c.why}: ${m.formula}\n</example>`),
    "</examples>",
    "",
    "<references>",
    c.references,
    ...voice.moments
      .filter((m) => voice.references.some((r) => r.moment === m.id))
      .map((m) => `${m.name}: ${voice.references.filter((r) => r.moment === m.id).map((r) => `«${r.text}»`).join(" · ")}`),
    "</references>",
  ].join("\n");
}

/** Los títulos de la guía en Markdown, por idioma. */
const MD = {
  es: {
    title: "# Voz y tono de Barberlytics",
    generated: "Generado con `npm run catalog` desde `scripts/lib/voice.mjs`. No se edita a mano. Doc: `/docs#/foundations/voice` · Investigación: `docs/VOZ_Y_TONO.md` · Revisión: herramienta `revisar_texto` del MCP de Vaho. En inglés: `VOICE.md`.",
    test: "Prueba rápida",
    personality: ["## Personalidad", "| Rasgo | Es | No es |"],
    exampleLine: (t) => `- **${t.name}.** Antes: «${t.example.before}» → Después: «${t.example.after}» (${t.example.why})`,
    tone: ["## Tono por momento", "Calidez, energía y detalle, de 1 a 3.", "| Momento | Quien lee | C · E · D | Fórmula | Antes | Después |"],
    grammar: "## Gramática",
    vocabulary: ["## Vocabulario", "| Usar | En vez de | Nota |"],
    banned: "## Prohibido",
    glossary: ["## Glosario del oficio", "| Término | Qué es | Cuándo va | Ojo | En vez de |"],
    verbs: ["## Verbos de botón", "| Para | Verbo | Cuándo | También | No |"],
    references: ["## Textos de referencia", "Copiados del catálogo: imítalos. `voice.test.ts` comprueba que sigan iguales."],
    review: [
      "## Cómo se revisa",
      "`npm run check` lee cada texto de los catálogos, en español y en inglés, con estas reglas (`voz/*`). El momento sale de la clave: `*.action.*` es un botón, `*.error` un error, `*.empty*` un estado vacío, `*.saved` un éxito, `clipper.*` la IA y lo de `i18n/booking/` la reserva. El MCP hace lo mismo con `revisar_texto` si le das la `clave`.",
    ],
    blocking: (list) => `Bloquean el commit: ${list}. Lo demás avisa. En el JSX de producto no se escribe texto suelto (\`texto-suelto\`): todo va por \`t()\`.`,
    exceptions: "Excepciones con nombre:",
    exceptionLine: (e) => `- ${e.allow.map((word) => `«${word}»`).join(", ")} en \`${e.keys}\`: ${e.reason}`,
    prompt: ["## Prompt de sistema", "Pégalo antes de pedir que se escriba o reescriba un texto de la plataforma."],
  },
  en: {
    title: "# Barberlytics voice and tone (English)",
    generated: "Generated by `npm run catalog` from `scripts/lib/voice.mjs` (English data in `voice.en.mjs`). Don't edit by hand. Docs: `/docs#/foundations/voice` · Review: the `revisar_texto` tool of the Vaho MCP with `idioma: \"en\"`. In Spanish: `VOZ.md`.",
    test: "Quick test",
    personality: ["## Personality", "| Trait | It is | It isn't |"],
    exampleLine: (t) => `- **${t.name}.** Before: «${t.example.before}» → After: «${t.example.after}» (${t.example.why})`,
    tone: ["## Tone by moment", "Warmth, energy and detail, from 1 to 3.", "| Moment | Who's reading | W · E · D | Formula | Before | After |"],
    grammar: "## Grammar",
    vocabulary: ["## Vocabulary", "| Use | Instead of | Note |"],
    banned: "## Banned",
    glossary: ["## Trade glossary", "| Term | What it is | When it goes | Careful | Instead of |"],
    verbs: ["## Button verbs", "| To | Verb | When | Also | Not |"],
    references: ["## Reference copy", "Copied from the catalog: imitate them. `voice.test.ts` checks they stay the same."],
    review: [
      "## How it's checked",
      "`npm run check` reads every text in the catalogs, Spanish and English, with these rules (`voz/*`). The moment comes from the key: `*.action.*` is a button, `*.error` an error, `*.empty*` an empty state, `*.saved` a success, `clipper.*` the AI and anything in `i18n/booking/` the client booking. The MCP does the same with `revisar_texto` when you pass the `clave`.",
    ],
    blocking: (list) => `These block the commit: ${list} (in English, \`usted\` is the stiff, formal register). Everything else warns. Product JSX has no loose text (\`texto-suelto\`): it all goes through \`t()\`.`,
    exceptions: "Named exceptions:",
    exceptionLine: (e) => `- ${e.allow.map((word) => `«${word}»`).join(", ")} in \`${e.keys}\`: ${e.reason}`,
    prompt: ["## System prompt", "Paste it before asking for platform copy to be written or rewritten."],
  },
};

/** `ai-tools/VOZ.md` (español) y `ai-tools/VOICE.md` (inglés): la guía entera, para una IA. La escribe `npm run catalog`. */
export function voiceMarkdown(locale = "es") {
  const voice = voiceFor(locale);
  const m = MD[voice.locale];
  const md = [
    m.title,
    "",
    m.generated,
    "",
    `> ${voice.summary}`,
    "",
    `${m.test}: ${voice.test}`,
    "",
    m.personality[0],
    "",
    m.personality[1],
    "|---|---|---|",
    ...voice.traits.map((t) => `| ${t.name} | ${t.is} | ${t.isNot} |`),
    "",
    ...voice.traits.map(m.exampleLine),
    "",
    m.tone[0],
    "",
    m.tone[1],
    "",
    m.tone[2],
    "|---|---|---|---|---|---|",
    ...voice.moments.map((x) => `| ${x.name} | ${x.reader} | ${x.warmth} · ${x.energy} · ${x.detail} | ${x.formula} | ${x.before} | ${x.after} |`),
    "",
    m.grammar,
    "",
    ...voice.grammar.map((g, i) => `${i + 1}. **${g.title}.** ${g.body} ${COPY[voice.locale].no}: «${g.bad}». ${COPY[voice.locale].yes}: «${g.good}».`),
    "",
    m.vocabulary[0],
    "",
    m.vocabulary[1],
    "|---|---|---|",
    ...voice.vocabulary.map((v) => `| ${v.use} | ${v.instead.join(", ")} | ${v.note} |`),
    "",
    m.banned,
    "",
    ...voice.banned.map((b) => `- **${b.group}** — ${b.reason} ${b.words.map((w) => `«${w}»`).join(", ")}.`),
    "",
    m.glossary[0],
    "",
    ...voice.glossaryGroups.flatMap((group) => [
      `### ${group.name}`,
      "",
      m.glossary[1],
      "|---|---|---|---|---|",
      ...voice.glossary.filter((g) => g.group === group.id).map((g) => `| ${g.term} | ${g.means} | ${g.use} | ${g.notThis ?? ""} | ${(g.avoid ?? []).join(", ")} |`),
      "",
    ]),
    m.verbs[0],
    "",
    m.verbs[1],
    "|---|---|---|---|---|",
    ...voice.verbs.map((v) => `| ${v.action} | ${v.use} | ${v.when} | ${v.also.map((a) => `${a.verb}: ${a.when}`).join(" ")} | ${avoidList(v).join(", ")} |`),
    "",
    m.references[0],
    "",
    m.references[1],
    "",
    ...voice.references.map((r) => `- **${voice.moments.find((x) => x.id === r.moment)?.name ?? r.moment}** · \`${r.key}\` — «${r.text}» (${r.why})`),
    "",
    m.review[0],
    "",
    m.review[1],
    "",
    m.blocking(BLOCKING_RULES.map((rule) => `\`${rule}\``).join(", ")),
    ...(voice.exceptions.length > 0 ? ["", m.exceptions, "", ...voice.exceptions.map(m.exceptionLine)] : []),
    "",
    m.prompt[0],
    "",
    m.prompt[1],
    "",
    "```text",
    voicePrompt(voice.locale),
    "```",
    "",
  ];
  return md.join("\n");
}
