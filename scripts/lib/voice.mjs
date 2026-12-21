/**
 * La voz de Barberlytics, en un solo sitio: personalidad, tono por momento, gramática, vocabulario y
 * la revisión de un texto. La leen cuatro consumidores y ninguno guarda su propia copia:
 *   - la doc (Fundamentos › Voz y tono, con su probador);
 *   - `npm run catalog`, que escribe `ai-tools/VOZ.md` (publicado en `/vaho/voz.md`);
 *   - `npm run check`, que avisa con `palabra-vetada` en los catálogos de textos;
 *   - `revisar_texto` del servidor MCP.
 * Investigación y decisiones: `docs/VOZ_Y_TONO.md`.
 */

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
  { group: "Presión y culpa", reason: "La voz acompaña; no asusta ni regaña.", words: ["estás perdiendo", "no te lo pierdas", "última oportunidad", "deberías"] },
  { group: "Usted", reason: "Se tutea siempre.", words: ["usted", "ingrese", "seleccione", "haga clic"] },
  { group: "Clipper", reason: "Clipper no se disculpa por ser una IA ni sobreactúa.", words: ["como modelo de lenguaje", "soy solo una ia", "claro que sí"] },
];

const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Límite de palabra que entiende acentos y eñes (el `\b` de JavaScript no). */
const bounded = (source) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${source.replace(/\\b/g, "")})(?![\\p{L}\\p{N}])`, "giu");

const VOCABULARY_RES = VOCABULARY.map((entry) => ({ entry, re: bounded(entry.match) }));
const BANNED_RES = BANNED.flatMap((group) => group.words.map((word) => ({ group, word, re: bounded(escape(word).replace(/\s+/g, "\\s+")) })));

export const BUTTON_MAX = 24;
const SENTENCE_MAX = 25;
const CONFIRM_WORDS = /^(sí|si|aceptar|ok|okay|de acuerdo|vale)$/i;
const GENDERED_THIRD = /(?<![\p{L}])(llámalo|escríbele a él|pídele al dueño|avísale a él|bienvenido)(?![\p{L}])/giu;
const INCLUSIVE_MARKS = /\p{L}+(?:@(?![\p{L}\p{N}])|\/as?(?![\p{L}])|\((?:a|as)\))/giu;
const EMOJI = /\p{Extended_Pictographic}/u;
/** «Por favor» se admite solo con el cliente que reserva; por eso no está en `BANNED`, que revisa todos los catálogos. */
const PLEASE = /(?<![\p{L}])por\s+favor(?![\p{L}])/giu;
/** «cita(s)», «producto(s)», «sucursal(es)»: el plural va en la variante `_plural` de la clave. */
const HAND_PLURAL = /\p{L}+\((?:s|es)\)/giu;

/**
 * Qué reglas bloquean (error) y cuáles solo avisan. Bloquea lo que no tiene discusión: el «usted», un
 * botón que no dice qué hace o que no cabe y los emojis. Lo demás pide criterio y se queda en aviso.
 */
export const BLOCKING_RULES = ["usted", "boton-generico", "boton-largo", "emoji"];

/** Dónde explica la doc cada regla: la sección de `/docs#/foundations/voice`. */
export const RULE_GUIDE = {
  vocabulario: { section: "palabras", label: "Vocabulario › Una palabra para cada cosa" },
  "palabra-vetada": { section: "prohibidas", label: "Vocabulario › Lo que no se escribe" },
  usted: { section: "reglas", label: "Gramática › Tú, siempre" },
  genero: { section: "reglas", label: "Gramática › Género" },
  emoji: { section: "reglas", label: "Gramática › Emojis" },
  exclamacion: { section: "reglas", label: "Gramática › Exclamaciones" },
  "frase-larga": { section: "reglas", label: "Gramática › Longitud" },
  "plural-a-mano": { section: "reglas", label: "Gramática › Cifras y dinero" },
  "boton-largo": { section: "reglas", label: "Gramática › Botones" },
  "boton-generico": { section: "reglas", label: "Gramática › Botones" },
  "boton-verbo": { section: "reglas", label: "Gramática › Botones" },
  puntuacion: { section: "reglas", label: "Gramática › Botones" },
  borrar: { section: "momentos", label: "Tono por momento › Borrar" },
};

/**
 * Excepciones con nombre: una palabra que la voz no usa, admitida solo en unas claves y por una razón.
 * El check y la doc las leen; nunca se apaga una regla entera.
 */
export const VOICE_EXCEPTIONS = [
  { keys: "^customers\\.(privacy\\.|action\\.privacyRequests$)", allow: ["solicitud", "solicitudes"], reason: "En Privacidad «solicitud» es el término de la Ley 1581 (habeas data): así lo nombra la ley y así lo busca el cliente." },
];
const EXCEPTION_RES = VOICE_EXCEPTIONS.map((exception) => ({ exception, keys: new RegExp(exception.keys), allow: new Set(exception.allow.map((word) => word.toLowerCase())) }));

/** El último tramo de la clave dice que el texto acompaña a algo, no que sea un botón. */
const NOT_A_LABEL = /^(title|hint|description|body|aria|lead|note|caption|help|tooltip|summary|kicker)$|(Blocked|Reason|Hint|Title|Description|Aria)$/;

/**
 * El momento de un texto según su clave de catálogo y el archivo donde vive, para que el check revise
 * cada texto como lo que es. Devuelve `undefined` cuando la clave no lo dice.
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
 * Revisa un texto de catálogo: deduce el momento de la clave, quita lo que una excepción admite y le
 * pone a cada hallazgo su nivel (`BLOCKING_RULES`) y la sección de la doc que lo explica.
 */
export function reviewEntry(key, text, { file = "" } = {}) {
  const moment = momentForKey(key, file);
  const allowed = EXCEPTION_RES.filter((item) => item.keys.test(key));
  const value = String(text ?? "");
  return reviewText(value, { moment })
    .filter((finding) => !allowed.some((item) => item.allow.has(value.slice(finding.at, finding.at + finding.length).toLowerCase())))
    .map((finding) => ({ ...finding, moment, level: BLOCKING_RULES.includes(finding.rule) ? "error" : "aviso", guide: RULE_GUIDE[finding.rule] }));
}

/**
 * Revisa un texto contra la voz. `moment` (un id de `MOMENTS`) afina las reglas que dependen del
 * momento: exclamaciones, botones y confirmaciones. Devuelve los hallazgos en el orden del texto.
 */
export function reviewText(text, { moment } = {}) {
  const findings = [];
  const add = (rule, message, at = 0, level = "aviso", length = 0) => findings.push({ rule, message, at, length, level });
  const value = String(text ?? "");
  // Lo que va entre llaves es una variable ({link}, {name}): no lo lee nadie. Se tapa con espacios para no mover las posiciones.
  const prose = value.replace(/\{[^{}]*\}/g, (slot) => " ".repeat(slot.length));

  for (const { entry, re } of VOCABULARY_RES)
    for (const match of prose.matchAll(re)) add("vocabulario", `«${match[0]}» → «${entry.use}».${entry.note ? ` ${entry.note}` : ""}`, match.index, "aviso", match[0].length);
  for (const { group, word, re } of BANNED_RES)
    for (const match of prose.matchAll(re)) {
      if (group.group === "Usted") add("usted", `«${match[0]}»: ${group.reason} («Escribe tu celular», no «Ingrese su celular»).`, match.index, "error", match[0].length);
      else add("palabra-vetada", `«${match[0]}» (${group.group.toLowerCase()}): ${group.reason}`, match.index, "aviso", match[0].length);
    }
  for (const match of prose.matchAll(GENDERED_THIRD)) add("genero", `«${match[0]}» supone el género: nombra a la persona o reformula («Hola, {name}», «Llama a {client}»).`, match.index, "aviso", match[0].length);
  for (const match of prose.matchAll(INCLUSIVE_MARKS)) add("genero", `«${match[0]}»: sin @, x ni barras. Reformula con un genérico («la clientela», «quien atiende»).`, match.index, "aviso", match[0].length);
  if (EMOJI.test(value)) add("emoji", "Sin emojis en la interfaz.", value.search(EMOJI), "error");
  for (const match of prose.matchAll(HAND_PLURAL)) add("plural-a-mano", `«${match[0]}»: el plural va en la variante \`_plural\` de la clave («1 cita», «3 citas»), no entre paréntesis.`, match.index, "aviso", match[0].length);
  if (moment !== "reserva")
    for (const match of prose.matchAll(PLEASE)) add("palabra-vetada", `«${match[0]}» (muletillas): en la plataforma se pide sin rodeos; «por favor» queda para el cliente que reserva.`, match.index, "aviso", match[0].length);

  const exclamations = (value.match(/¡/g) ?? []).length;
  const momentInfo = MOMENTS.find((item) => item.id === moment);
  if (exclamations > 1) add("exclamacion", `${exclamations} exclamaciones: una por mensaje como mucho.`, value.indexOf("¡"));
  else if (exclamations === 1 && momentInfo && !momentInfo.exclaim) add("exclamacion", `En «${momentInfo.name}» no va «¡!»: solo en logros y en la reserva.`, value.indexOf("¡"));

  for (const sentence of value.split(/(?<=[.?!…])\s+/)) {
    const count = sentence.split(/\s+/).filter(Boolean).length;
    if (count > SENTENCE_MAX) add("frase-larga", `Una frase de ${count} palabras: 25 como máximo. Pártela.`, value.indexOf(sentence));
  }

  if (moment === "boton") {
    if (value.length > BUTTON_MAX) add("boton-largo", `${value.length} caracteres: un botón tiene ${BUTTON_MAX} como máximo.`, 0, "error");
    const first = value.trim().split(/\s+/)[0] ?? "";
    if (CONFIRM_WORDS.test(value.trim())) add("boton-generico", "«Sí», «Aceptar» u «OK» no dicen qué pasa: repite el verbo de la pregunta.", 0, "error");
    else if (first && !/(ar|er|ir)$/i.test(first)) add("boton-verbo", `«${first}» no es un verbo en infinitivo: «Agendar cita», no «Nueva cita».`);
    if (/\.$/.test(value.trim())) add("puntuacion", "Un botón no lleva punto final.");
  } else if (moment === "borrar" && /(?<![\p{L}])aceptar(?![\p{L}])/iu.test(value)) {
    add("borrar", "El botón repite el verbo de la pregunta («Borrar nota»); nunca dice «Aceptar».");
  }

  return findings.sort((a, b) => a.at - b.at);
}

/** Las reglas como prompt de sistema: lo que se pega antes de pedirle a una IA que escriba o reescriba un texto. */
export function voicePrompt() {
  return [
    "<instructions>",
    "Escribes los textos de Barberlytics, la plataforma que hace crecer barberías y barberos. Una sola voz en toda la plataforma: " + VOICE_SUMMARY,
    "",
    "Rasgos (lo que es / lo que no es):",
    ...TRAITS.map((t) => `- ${t.name}: ${t.is} No es: ${t.isNot}`),
    "",
    "Gramática:",
    ...GRAMMAR.map((g, i) => `${i + 1}. ${g.title}. ${g.body} No: «${g.bad}». Sí: «${g.good}».`),
    "",
    "Vocabulario (usa la de la izquierda):",
    ...VOCABULARY.map((v) => `- ${v.use}, no ${v.instead.join(" ni ")}.${v.note ? ` ${v.note}` : ""}`),
    "",
    "Nunca escribas: " + BANNED.flatMap((b) => b.words).join(", ") + ".",
    "",
    "Antes de responder, revisa: ¿tutea?, ¿una idea por frase?, ¿dice qué hacer después?, ¿cifras con formato?, ¿ninguna palabra vetada?",
    "</instructions>",
    "",
    "<examples>",
    ...MOMENTS.map((m) => `<example momento="${m.name}">\nAntes: ${m.before}\nDespués: ${m.after}\nPor qué: ${m.formula}\n</example>`),
    "</examples>",
  ].join("\n");
}

/** `ai-tools/VOZ.md`: la guía entera, para una IA. La escribe `npm run catalog`. */
export function voiceMarkdown() {
  const md = [
    "# Voz y tono de Barberlytics",
    "",
    "Generado con `npm run catalog` desde `scripts/lib/voice.mjs`. No se edita a mano. Doc: `/docs#/foundations/voice` · Investigación: `docs/VOZ_Y_TONO.md` · Revisión: herramienta `revisar_texto` del MCP de Vaho.",
    "",
    `> ${VOICE_SUMMARY}`,
    "",
    `Prueba rápida: ${VOICE_TEST}`,
    "",
    "## Personalidad",
    "",
    "| Rasgo | Es | No es |",
    "|---|---|---|",
    ...TRAITS.map((t) => `| ${t.name} | ${t.is} | ${t.isNot} |`),
    "",
    ...TRAITS.map((t) => `- **${t.name}.** Antes: «${t.example.before}» → Después: «${t.example.after}» (${t.example.why})`),
    "",
    "## Tono por momento",
    "",
    "Calidez, energía y detalle, de 1 a 3.",
    "",
    "| Momento | Quien lee | C · E · D | Fórmula | Antes | Después |",
    "|---|---|---|---|---|---|",
    ...MOMENTS.map((m) => `| ${m.name} | ${m.reader} | ${m.warmth} · ${m.energy} · ${m.detail} | ${m.formula} | ${m.before} | ${m.after} |`),
    "",
    "## Gramática",
    "",
    ...GRAMMAR.map((g, i) => `${i + 1}. **${g.title}.** ${g.body} No: «${g.bad}». Sí: «${g.good}».`),
    "",
    "## Vocabulario",
    "",
    "| Usar | En vez de | Nota |",
    "|---|---|---|",
    ...VOCABULARY.map((v) => `| ${v.use} | ${v.instead.join(", ")} | ${v.note} |`),
    "",
    "## Prohibido",
    "",
    ...BANNED.map((b) => `- **${b.group}** — ${b.reason} ${b.words.map((w) => `«${w}»`).join(", ")}.`),
    "",
    "## Cómo se revisa",
    "",
    "`npm run check` lee cada texto de los catálogos en español con estas reglas (`voz/*`). El momento sale de la clave: `*.action.*` es un botón, `*.error` un error, `*.empty*` un estado vacío, `*.saved` un éxito, `clipper.*` la IA y lo de `i18n/booking/` la reserva. El MCP hace lo mismo con `revisar_texto` si le das la `clave`.",
    "",
    `Bloquean el commit: ${BLOCKING_RULES.map((rule) => `\`${rule}\``).join(", ")}. Lo demás avisa. En el JSX de producto no se escribe texto suelto (\`texto-suelto\`): todo va por \`t()\`.`,
    "",
    "Excepciones con nombre:",
    "",
    ...VOICE_EXCEPTIONS.map((exception) => `- ${exception.allow.map((word) => `«${word}»`).join(", ")} en \`${exception.keys}\`: ${exception.reason}`),
    "",
    "## Prompt de sistema",
    "",
    "Pégalo antes de pedir que se escriba o reescriba un texto de la plataforma.",
    "",
    "```text",
    voicePrompt(),
    "```",
    "",
  ];
  return md.join("\n");
}
