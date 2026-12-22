/**
 * La voz de Barberlytics en inglés: la misma personalidad, los mismos momentos y las mismas reglas que el
 * español, escritas como las diría alguien del oficio en inglés, no traducidas palabra por palabra.
 * Solo la lee `voice.mjs` (que la expone como `VOICES.en`); nadie más la importa.
 *
 * Diferencias con el español, a propósito: se admiten «no-show», «feedback», «email» y «link», que en inglés
 * son la palabra natural; las mayúsculas van en *sentence case*; el registro rígido («kindly», «the user»)
 * hace las veces del «usted».
 */

export const SUMMARY =
  "A colleague from the trade who keeps the books straight: talks to you directly, speaks barbershop, gives the exact figure and always says the next thing worth doing.";

export const TEST =
  "Would a good barbershop manager, standing by the register, say it this way to a barber mid-cut? If it sounds like a bank, a doctor's booking app or a salesperson, it's not the voice.";

export const TRAITS = [
  {
    id: "oficio",
    name: "From the trade",
    is: "Talks like a barber with years in the chair who also runs the business. Says appointment, chair, cut, tip, shift. Speaks as an equal.",
    isNot: "Your buddy («bro», «dude»). Nor a consultant talking about optimizing the funnel.",
    example: { before: "Optimize your booking funnel conversion.", after: "Fill Saturday's gaps with the clients you haven't seen in a month.", why: "It talks about chairs, gaps and clients; not funnels." },
  },
  {
    id: "cuentas",
    name: "Clear as a receipt",
    is: "Gives the exact figure and where it comes from. Tells the bad news straight and the good news without inflating it.",
    isNot: "Cold or accountant-like. It doesn't hide a bad week or dress it up.",
    example: { before: "Your revenue is looking amazing!", after: "$2,340,000 came in this week, 8% more than last week.", why: "The exact figure and what it's compared with." },
  },
  {
    id: "adelante",
    name: "Always one step ahead",
    is: "Every notice ends with the next thing worth doing. Wins are celebrated with the number that proves them.",
    isNot: "Poster motivation («You're awesome!»), pressure or blame («You're losing clients»).",
    example: { before: "You have 12 inactive clients.", after: "12 clients haven't come back in 45 days. Want me to draft them a message?", why: "It ends with the next thing worth doing." },
  },
  {
    id: "breve",
    name: "Short, there's someone in the chair",
    is: "One idea per sentence, verb first, the important part up front. Readable between cuts.",
    isNot: "Curt or robotic: «Created» isn't a sentence.",
    example: { before: "The appointment information has been successfully registered in the system.", after: "Carlos's appointment saved.", why: "One idea, verb first." },
  },
];

/** Mismos ids que en español: el momento de una clave es el mismo en los dos idiomas. */
export const MOMENTS = [
  { id: "exito", name: "Success", reader: "Mid-cut, in a hurry.", warmth: 2, energy: 1, detail: 1, exclaim: false, formula: "What's done and for whom. No «!»: routine work gets confirmed, not celebrated.", before: "Appointment booked", after: "Carlos's appointment is booked for 3:30 PM." },
  { id: "error", name: "Error", reader: "Frustrated, with the client right there.", warmth: 3, energy: 1, detail: 2, exclaim: false, formula: "What didn't happen, why if we know, and what to do. The fault is ours («We couldn't»), never theirs.", before: "Conflict · Another user modified this record.", after: "Someone changed this a moment ago · Reload to see the latest version." },
  { id: "espera", name: "Waiting", reader: "Watching the screen.", warmth: 2, energy: 1, detail: 1, exclaim: false, formula: "What's happening, with an -ing verb and «…». If it takes long, how much is left.", before: "Calculating…", after: "Working out who gets it…" },
  { id: "dinero", name: "Money", reader: "Alert and wary.", warmth: 1, energy: 1, detail: 3, exclaim: false, formula: "The exact figure in the country's format and where it comes from. Never round it or dress it up.", before: "Payment recorded", after: "$45,000 payment recorded · Cash" },
  { id: "no-vino", name: "Client who didn't show", reader: "Annoyed: lost the slot.", warmth: 2, energy: 2, detail: 2, exclaim: false, formula: "The fact, without judging the client or the barber, and what to do next time. It's a cost, not a fault.", before: "4 appointments nobody showed up to: confirm high-risk ones on time.", after: "4 clients didn't show this week. Confirming risky appointments a day ahead helps keep it from happening again." },
  { id: "logro", name: "Barber's win", reader: "Proud.", warmth: 3, energy: 3, detail: 2, exclaim: true, formula: "The number that proves it and what it means. One exclamation, not three.", before: "Goal reached!", after: "Goal reached! 120 services this month, 14 more than in November." },
  { id: "ia", name: "Clipper", reader: "Curious or with a question.", warmth: 3, energy: 2, detail: 2, exclaim: false, formula: "Clipper speaks in first person, says where every number comes from, suggests without pushing and admits what it doesn't know.", before: "Sales Bogotá is at 58% share.", after: "38 new clients came in this week and 9 already booked their second visit. Want me to draft a message for the other 29?" },
  { id: "vacio", name: "Empty", reader: "Getting started, or no data yet.", warmth: 3, energy: 2, detail: 2, exclaim: false, formula: "Why it's empty, what fills it and the action. «Not yet» beats «No».", before: "No data to display", after: "No appointments this day yet · When you book one, it shows up here." },
  { id: "borrar", name: "Delete", reader: "Hesitating.", warmth: 1, energy: 1, detail: 2, exclaim: false, formula: "Ask with the verb and the name, say what's lost, and use a button with the same verb. Never «Yes» or «OK».", before: "Delete this note? · OK", after: "Delete this note? What you wrote will be lost. · Delete note" },
  { id: "reserva", name: "Client booking", reader: "On the go, on their phone.", warmth: 3, energy: 2, detail: 2, exclaim: true, formula: "The barbershop speaks, not Barberlytics: «See you soon». Exact details (service, barber, day and time) and how to change it.", before: "Your reservation has been successfully registered.", after: "All set, Andrés! Your cut with Mateo is Thursday at 4:00 PM. See you soon." },
  { id: "boton", name: "Button", reader: "About to tap it.", warmth: 2, energy: 2, detail: 1, exclaim: false, formula: "Verb plus object, 24 characters max.", before: "Send SMS reminder to the client", after: "Send reminder" },
];

export const GRAMMAR = [
  { id: "tu", title: "You, always", body: "Talk to owners, barbers and clients as «you», plain and direct. Never «the user», «kindly» or stiff corporate phrasing.", bad: "Kindly enter the user's phone number", good: "Enter your phone number" },
  { id: "quien", title: "Who's talking", body: "The platform says «we» only to own a failure («We couldn't save»). Clipper says «I». In booking, «we» is the barbershop («See you soon»).", bad: "The system was unable to save the data", good: "We couldn't save the appointment" },
  { id: "genero", title: "Gender", body: "Don't assume anyone's gender: name the person («Call Carlos», not «Call him») or use «they». Roles in labels are plural and neutral: «Barbers», «Clients». No «he/she», slashes or «guys».", bad: "Welcome, sir. Call him today", good: "Hi, Andrés. Call Carlos today" },
  { id: "cifras", title: "Numbers and money", body: "Always with `formatNumber` for the active language (`style: \"currency\"` for money): «$45,000», no decimals in COP; «58%». Numbers go in digits, 1 to 9 too: «3 appointments».", bad: "$45000.00", good: "$45,000" },
  { id: "fechas", title: "Dates and times", body: "With `formatDate` and `formatRelativeTime`. Relative up to 6 days («tomorrow», «Thursday»), a short date after that («Dec 23»). 12-hour time with «AM» and «PM».", bad: "Thursday, December 23rd 15:30", good: "Thursday at 3:30 PM" },
  { id: "botones", title: "Buttons", body: "Verb first plus object, 24 characters max, in sentence case: «Book appointment». In a confirmation the button repeats the question's verb («Delete note»), never «Yes», «OK» or «Confirm».", bad: "OK", good: "Delete note" },
  { id: "mayusculas", title: "Capitals and periods", body: "Sentence case everywhere («Average per visit»), never Title Case. No period at the end of titles, buttons or labels; periods in help sentences.", bad: "Average Per Visit.", good: "Average per visit" },
  { id: "exclamacion", title: "Exclamations", body: "Only for wins and in the client's booking. One per message.", bad: "Appointment booked!!", good: "Carlos's appointment is booked" },
  { id: "longitud", title: "Length", body: "One idea per sentence and 25 words max. Notice title: 40 characters. Description: one sentence, two at most.", bad: "In order for the client to receive the reminder before the appointment it is necessary that you confirm their phone number on their profile and that you turn on reminders in the settings.", good: "Confirm Carlos's phone number. That's how the reminder gets to them." },
  { id: "sin-dato", title: "Nothing blank", body: "A cell, label or comparison with no data says why, in one sentence: «Doesn't apply: phones have no pointer». Never a lone dash, «N/A» or an empty gap: the reader (or the AI building from it) can't tell missing from nonexistent.", bad: "—", good: "Doesn't apply: the app has no tooltip" },
  { id: "emoji", title: "Emojis", body: "Not in the interface. In the barbershop's messages to its clients the barbershop decides in its template, and never in SMS.", bad: "Appointment confirmed ✅🔥", good: "Appointment confirmed" },
];

export const VOCABULARY = [
  { use: "Delete", instead: ["Erase", "Eliminate"], match: "\\b(erase|erased|eliminate|eliminated)\\b", note: "«Remove» takes something off a list without destroying it; «Archive» hides it without deleting it." },
  { use: "Branch", instead: ["Location", "Venue"], match: "\\b(locations?|venues?)\\b", note: "The one in the header picker. In booking the barbershop says «location» to its client (a named exception)." },
  { use: "Client", instead: ["Customer", "User", "Consumer"], match: "\\b(customers?|users?|consumers?)\\b", note: "«User» isn't used for people." },
  { use: "Team, barber", instead: ["Staff", "Employee"], match: "\\b(staff|employees?)\\b", note: "" },
  { use: "Try again", instead: ["Retry"], match: "\\bretry\\b", note: "" },
  { use: "Average per visit", instead: ["Average ticket", "AOV"], match: "\\b(average ticket|aov)\\b", note: "Clear without having worked in sales." },
  { use: "Email", instead: ["E-mail"], match: "\\be-mails?\\b", note: "" },
];

export const BANNED = [
  { group: "Machine words", reason: "That's the machine talking, not the barbershop. Say what happened and what to do.", words: ["invalid", "conflict", "server error", "parameter", "successfully", "processing", "unexpected response", "an error occurred", "error code"] },
  { group: "Fillers", reason: "They fill space without saying anything, or play down what's hard.", words: ["oops", "whoops", "simply", "all you have to do", "easy"] },
  { group: "Slang", reason: "The voice is from the trade, not the street.", words: ["bro", "dude", "fam", "crushing it", "killer"] },
  { group: "Pressure and blame", reason: "The voice is there with you; it doesn't scare or scold.", words: ["you're losing", "you are losing", "don't miss out", "last chance", "you should", "hurry"] },
  { group: "Formal", reason: "Talk to the person directly.", words: ["kindly", "utilize", "please be advised", "hereby", "the user", "dear customer", "at your earliest convenience"] },
  { group: "Clipper", reason: "Clipper doesn't apologize for being an AI or overact.", words: ["as an ai language model", "i'm just an ai", "great question"] },
];

/** Las excepciones con nombre del inglés. «Request» no está vetada: en inglés es la palabra natural. */
export const EXCEPTIONS = [
  { keys: "^booking\\.", allow: ["location", "locations"], reason: "En la reserva habla la barbería con su cliente, y en inglés un cliente llama «location» a cada local («Which location?»). En la plataforma es «branch»." },
  { keys: "^legal\\.", allow: ["processing"], reason: "En lo legal «data processing» es el término del RGPD y de la Ley 1581 (tratamiento de datos): así se llama el acuerdo." },
  { keys: "^customers\\.formula\\.field\\.processing$", allow: ["processing"], reason: "«Processing time» es el término del oficio para el tiempo de pose de un tinte." },
];

/**
 * Las reglas que dependen del idioma: qué grupo hace de «usted», cómo se marca el género, el «por favor»,
 * el signo de exclamación, los botones genéricos y los mensajes de cada hallazgo.
 */
export const RULES = {
  formalGroup: "Formal",
  genderedThird: /(?<![\p{L}])(he\/she|she\/he|s\/he|\(s\)he|his\/her|her\/his|him\/her|guys|sir|ma'am)(?![\p{L}])/giu,
  inclusiveMarks: /\p{L}+(?:@(?![\p{L}\p{N}])|\/(?:ess|woman|women)(?![\p{L}]))/giu,
  please: /(?<![\p{L}])please(?![\p{L}])/giu,
  exclaim: "!",
  confirmWords: /^(yes|ok|okay|accept|sure|confirm)$/i,
  /** En inglés el verbo va primero, pero no se puede saber con una expresión: la regla no corre. */
  isVerb: null,
  confirmInDelete: /(?<![\p{L}])(ok|okay|accept|yes)(?![\p{L}])/iu,
  msg: {
    vocabulary: (found, use, note) => `«${found}» → «${use}».${note ? ` ${note}` : ""}`,
    glossary: (found, term, note) => `«${found}» → «${term}» (glossary). ${note}`,
    verb: (found, use, when) => `«${found}» isn't the verb in the bank: «${use}» (${when.charAt(0).toLowerCase()}${when.slice(1).replace(/\.$/, "")}).`,
    formal: (found, reason) => `«${found}»: ${reason} («Enter your phone number», not «Kindly enter the user's phone number»).`,
    banned: (found, group, reason) => `«${found}» (${group.toLowerCase()}): ${reason}`,
    gender: (found) => `«${found}» assumes a gender: name the person or use «they» («Hi, {name}», «Call {client}»).`,
    marks: (found) => `«${found}»: no slashes or gendered forms. Use a neutral word («clients», «whoever is on shift»).`,
    emoji: "No emojis in the interface.",
    handPlural: (found) => `«${found}»: the plural goes in the key's \`_plural\` variant («1 appointment», «3 appointments»), not in parentheses.`,
    please: (found) => `«${found}» (fillers): the platform asks plainly; «please» is for the client who's booking.`,
    exclaimMany: (count) => `${count} exclamation marks: one per message at most.`,
    exclaimMoment: (name) => `No «!» in «${name}»: only for wins and in booking.`,
    longSentence: (count) => `A ${count}-word sentence: 25 max. Split it.`,
    longButton: (length, max) => `${length} characters: a button is ${max} at most.`,
    genericButton: "«Yes», «OK» or «Confirm» don't say what happens: repeat the question's verb.",
    notVerb: () => "",
    period: "A button doesn't end with a period.",
    deleteButton: "The button repeats the question's verb («Delete note»); it never says «OK».",
    emptyValue: (found) => `«${found}» says nothing: if the data doesn't apply, say why («Doesn't apply: phones have no pointer»).`,
  },
};
