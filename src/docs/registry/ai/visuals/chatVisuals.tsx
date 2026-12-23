import * as React from "react";
import { ChatActionCard, ChatAgentMessage, ChatComposer, ChatPanel, ChatQuestionCard, ChatScreen, ChatThread, ChatUserMessage, ChatVoiceMode, ChatVoiceWaves, useActiveConversation, type ChatContextValue, type ChatVoiceWavesState } from "@/components/chat";
import { Button } from "@/components/ui/button";
import type { ChatAction, ChatMessage, ChatQuestion, Conversation } from "@/lib/chat";
import type { DocVisual } from "../../types";
import { DocsChat, DocsPanelHost } from "../chatDocsHost";
import { MOLD_HISTORY, Pinned, Thumb } from "./kit";

/**
 * Los bloques visuales del chat de Clipper (ChatComposer, ChatThread, ChatQuestionCard,
 * ChatActionCard, ChatPanel, ChatScreen y ChatVoiceMode), con una conversación de barbería.
 */

/* ── Datos de barbería ─────────────────────────────────────────────────────────────────── */

export const NOW = Date.now();
export const msg = (partial: Partial<ChatMessage> & Pick<ChatMessage, "id" | "role" | "text">): ChatMessage => ({ createdAt: NOW, status: "done", ...partial });

export const QUESTION_TEXT = "¿Cómo va la semana en Chapinero?";
export const ANSWER: ChatMessage = msg({
  id: "a1",
  role: "agent",
  text: "Vas en **82 % de ocupación**, seis puntos más que la semana pasada. Mateo está casi lleno; Camilo tiene **6 huecos** el viernes por la tarde.",
  via: "demo",
  sources: [
    { label: "Agenda · semana 51", detail: "Calendario › Chapinero" },
    { label: "Equipo", detail: "Mateo, Daniela y Camilo" },
  ],
  card: { kind: "bars", title: "Ocupación por barbero", rows: [{ label: "Mateo", value: 94 }, { label: "Daniela", value: 85 }, { label: "Camilo", value: 66 }] },
  followups: ["Llenar los huecos de Camilo", "¿Quién no ha vuelto este mes?", "Comparar con la semana pasada"],
});

const SEED: Conversation = {
  id: "barber-seed",
  title: "La semana en Chapinero",
  createdAt: NOW - 60_000,
  updatedAt: NOW,
  unread: false,
  messages: [msg({ id: "u1", role: "user", text: QUESTION_TEXT }), ANSWER],
};

const HISTORY: readonly Conversation[] = [
  SEED,
  { id: "h2", title: "Clientes en riesgo de diciembre", createdAt: NOW - 3 * 3600_000, updatedAt: NOW - 3 * 3600_000, unread: true, messages: [msg({ id: "h2u", role: "user", text: "Clientes en riesgo" }), msg({ id: "h2a", role: "agent", text: "Hay 18 frecuentes pasados de fecha." })] },
  { id: "h3", title: "Nómina de la quincena", createdAt: NOW - 26 * 3600_000, updatedAt: NOW - 26 * 3600_000, unread: false, messages: [msg({ id: "h3u", role: "user", text: "Nómina de la quincena" }), msg({ id: "h3a", role: "agent", text: "Cuadra con las citas cobradas." })] },
];

/** Estable: el contexto del chat de la doc se rehace si cambia. */
export const BARBER_CHAT: Partial<ChatContextValue> = {
  user: { name: "Mateo Rojas" },
  suggestions: ["¿Quién no ha vuelto este mes?", "Huecos libres el sábado", "Ventas de cera esta semana", "Clientes nuevos de Daniela"],
};

const noop = () => {};

/** El chat con las sugerencias por defecto (de otro producto): lo que pasa si no se le pasan las de la barbería. */
const GENERIC_CHAT: Partial<ChatContextValue> = { user: { name: "Mateo Rojas" } };

/* ── ChatComposer ──────────────────────────────────────────────────────────────────────── */

function Composer(props: Partial<React.ComponentProps<typeof ChatComposer>> & { initial?: string }) {
  const { initial = "", ...rest } = props;
  const [value, setValue] = React.useState(initial);
  return (
    <div className="w-full max-w-xl">
      <ChatComposer value={value} onChange={setValue} onSend={() => setValue("")} {...rest} />
    </div>
  );
}

function ComposerScene() {
  const [sent, setSent] = React.useState<readonly string[]>([]);
  const [value, setValue] = React.useState("");
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ul className="flex min-h-[64px] flex-col items-end gap-1.5">
        {sent.map((text) => <li key={text} className="dos-rise rounded-2xl bg-surface-muted px-3 py-1.5 text-sm text-text-primary">{text}</li>)}
        {sent.length === 0 && <li className="self-center text-xs text-text-muted">Escribe o toca una pregunta.</li>}
      </ul>
      <ChatComposer value={value} onChange={setValue} onSend={(text) => setSent((list) => [...list.slice(-2), text])} chips={["Huecos libres el sábado", "¿Quién no ha vuelto?"]} onChip={setValue} onVoice={noop} placeholder="Pregúntale a Clipper por tu barbería" />
    </div>
  );
}

export const chatComposerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma caja en sus formas. Toca una.",
    items: [
      { id: "full", label: "Completa", note: "Con «+», Voz y el aviso de errores: la portada y el panel.", code: "<ChatComposer value={value} onChange={setValue} onSend={send} onVoice={openVoice} />", render: () => <Thumb width={560} height={220} scale={0.55}><Composer onVoice={noop} placeholder="Pregúntale a Clipper" /></Thumb> },
      { id: "compact", label: "compact", note: "Una fila, para el pie de un hilo.", code: "<ChatComposer compact … />", render: () => <Thumb width={560} height={220} scale={0.55}><Composer compact placeholder="Responde a Clipper" /></Thumb> },
      { id: "chips", label: "Con chips", note: "Preguntas para arrancar, encima de la caja.", code: '<ChatComposer chips={["Huecos libres el sábado", …]} onChip={setValue} … />', render: () => <Thumb width={560} height={220} scale={0.55}><Composer chips={["Huecos libres el sábado", "¿Quién no ha vuelto?"]} onChip={noop} /></Thumb> },
      { id: "context", label: "Con contexto", note: "La pastilla dice sobre qué responde Clipper.", code: '<ChatComposer contextChip="Cliente · Santiago Pérez" onRemoveContext={clear} … />', render: () => <Thumb width={560} height={220} scale={0.55}><Composer contextChip="Cliente · Santiago Pérez" onRemoveContext={noop} /></Thumb> },
      { id: "photos", label: "Fotos", note: "attachKind=\"photos\": un botón de imagen en vez del «+» (la reserva).", code: '<ChatComposer attachKind="photos" … />', render: () => <Thumb width={560} height={220} scale={0.55}><Composer attachKind="photos" placeholder="Cuéntale cómo lo quieres" /></Thumb> },
    ],
  },
  anatomy: {
    lead: "La caja de escribir de todo el chat.",
    render: () => (
      <Pinned pins={["-top-2 left-2", "top-12 left-2", "bottom-10 left-3", "bottom-10 right-12", "bottom-10 right-2"]} className="w-full max-w-xl">
        <Composer contextChip="Cliente · Santiago Pérez" onRemoveContext={noop} onVoice={noop} initial="¿Cuándo le toca volver?" />
      </Pinned>
    ),
    marks: ["La pastilla de contexto (`contextChip`), con su ✕.", "El texto: Enter envía, Shift+Enter baja de línea.", "El «+»: conectores y archivos (⌘U).", "Voz (`onVoice`): sin él no sale.", "Enviar, con halo cuando hay texto."],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "empty", label: "Vacía", note: "Enviar apagado hasta que hay texto.", render: () => <Composer placeholder="Pregúntale a Clipper" /> },
      { id: "filled", label: "Con texto", note: "Enviar se enciende.", render: () => <Composer initial="Huecos libres el sábado con Camilo" /> },
      { id: "disabled", label: "Deshabilitada", note: "Mientras Clipper responde, no se envía otra.", render: () => <Composer disabled initial="Huecos libres el sábado" /> },
    ],
  },
  inAction: { lead: "Preguntarle a Clipper: escribe o toca un chip y envía.", hint: "Escribe y pulsa Enter", render: () => <ComposerScene /> },
  keyboard: [
    { key: "Enter", does: "envía el texto" },
    { key: "Shift + Enter", does: "baja de línea sin enviar" },
    { key: "⌘ / Ctrl + U", does: "adjunta archivos (con el «+»)" },
    { key: "Tab", does: "recorre chips, texto, «+», Voz y Enviar" },
  ],
  rules: [
    {
      title: "Dice sobre qué responde",
      bad: { note: "«¿Cuándo le toca volver?»: ¿a quién? Clipper no lo sabe.", render: () => <Thumb width={560} height={220} scale={0.5}><Composer initial="¿Cuándo le toca volver?" /></Thumb> },
      good: { note: "La pastilla de contexto dice de quién se habla.", render: () => <Thumb width={560} height={220} scale={0.5}><Composer contextChip="Cliente · Santiago Pérez" onRemoveContext={noop} initial="¿Cuándo le toca volver?" /></Thumb> },
    },
    {
      title: "Una caja por pantalla",
      bad: { note: "Dos cajas: no se sabe en cuál escribir ni a dónde va la respuesta.", render: () => <Thumb width={560} height={380} scale={0.5}><div className="flex w-full flex-col gap-3"><Composer compact placeholder="Responde a Clipper" /><Composer placeholder="Pregúntale a Clipper" /></div></Thumb> },
      good: { note: "Una sola, la misma en el panel y la portada.", render: () => <Thumb width={560} height={220} scale={0.5}><Composer placeholder="Pregúntale a Clipper" /></Thumb> },
    },
  ],
  checks: [
    { id: "label", title: "La caja tiene nombre", detail: "El placeholder no basta: el textarea lleva su etiqueta accesible.", code: 'placeholder="Pregúntale a Clipper"' },
    { id: "send", title: "Enviar se apaga vacío", detail: "Sin texto ni archivos no se envía; no lo fuerces.", code: "onSend={(text, files) => …}" },
    { id: "disclaimer", title: "El aviso se queda", detail: "«Puede cometer errores» sale salvo en un pie muy apretado.", code: "disclaimer" },
    { id: "one", title: "Una caja por pantalla", detail: "La misma en el panel, la portada y al volver de la voz.", code: "<ChatComposer />" },
    { id: "ime", title: "Respeta la composición", detail: "Enter no envía mientras se compone un acento o un emoji.", code: "!event.nativeEvent.isComposing" },
  ],
  history: [MOLD_HISTORY, { date: "8 oct 2026", title: "Fotos en la nota", body: "attachKind=\"photos\" para la reserva: galería o cámara." }, { date: "29 sep 2026", title: "Nace ChatComposer", body: "La caja del chat conversacional de IA." }],
};

/* ── ChatThread ────────────────────────────────────────────────────────────────────────── */

function SeededThread() {
  const conversation = useActiveConversation();
  if (!conversation) return null;
  return <ChatThread conversation={conversation} />;
}

function AgentState({ message }: { message: ChatMessage }) {
  return (
    <div className="w-full max-w-lg">
      <ChatAgentMessage message={message} isLast lang="es-CO" onStop={noop} onFinish={noop} onFeedback={noop} onFollowup={noop} onAnswer={noop} />
    </div>
  );
}

const SHORT = "Camilo tiene **6 huecos** el viernes entre las 3 y las 7 de la tarde.";

const AS_DOCUMENT = msg({
  id: "doc",
  role: "agent",
  text: "Informe de ocupación:\n\n- Mateo: 94 %, 32 citas, 2 huecos.\n- Daniela: 85 %, 29 citas, 4 huecos.\n- Camilo: 66 %, 22 citas, 6 huecos.\n- Total: 82 %, 83 citas.\n- Semana pasada: 76 %.\n- Diferencia: +6 puntos.",
});
const AS_MESSAGE = msg({ id: "msg", role: "agent", text: "Vas en **82 %**, seis puntos más que la semana pasada. Camilo tiene **6 huecos**.", card: ANSWER.card });
const NO_SOURCES = msg({ id: "nosrc", role: "agent", text: SHORT });
const WITH_SOURCES = msg({ id: "src", role: "agent", text: SHORT, sources: [{ label: "Agenda · semana 51", detail: "Calendario › Chapinero" }] });

export const chatThreadVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Mensajes",
    lead: "El hilo junta dos tipos de mensaje. Toca uno.",
    items: [
      { id: "user", label: "Pregunta", note: "A la derecha; al pasar, copiar y editar.", code: "<ChatUserMessage message={message} onEdit={resend} />", render: () => <Thumb width={512} height={160} scale={0.6}><div className="w-full max-w-lg"><ChatUserMessage message={msg({ id: "uv", role: "user", text: QUESTION_TEXT })} onEdit={noop} /></div></Thumb> },
      { id: "agent", label: "Respuesta", note: "Con el orbe, fuentes, tarjeta y sugerencias.", code: "<ChatAgentMessage message={message} isLast … />", render: () => <Thumb width={512} height={420} scale={0.34}><AgentState message={ANSWER} /></Thumb> },
    ],
  },
  anatomy: {
    lead: "Una respuesta completa del agente.",
    render: () => (
      <Pinned pins={["top-0 -left-2", "top-6 left-10", "top-28 left-10", "bottom-24 left-10", "bottom-2 left-10"]} className="w-full max-w-lg">
        <AgentState message={ANSWER} />
      </Pinned>
    ),
    marks: ["El orbe de Clipper: quién habla.", "El texto, con negritas y listas (markdown ligero).", "Las fuentes, con su detalle al pasar.", "La tarjeta de datos (`card`: barras o cifras).", "Acciones y sugerencias para seguir (solo en la última)."],
  },
  states: {
    lead: "message.status cambia lo que se ve de la respuesta. Se recorren solos.",
    items: [
      { id: "pending", label: "Pensando", note: "pending: el orbe gira, el rótulo brilla y cuenta segundos.", render: () => <AgentState message={msg({ id: "sp", role: "agent", text: "", status: "pending" })} /> },
      { id: "streaming", label: "Escribiendo", note: "streaming: el texto aparece solo y se puede detener.", render: () => <AgentState message={msg({ id: "ss", role: "agent", text: SHORT + " Mateo y Daniela están casi llenos; si quieres, les escribo a los clientes que suelen venir el viernes.", status: "streaming" })} /> },
      { id: "done", label: "Lista", note: "done: fuentes, acciones y sugerencias.", render: () => <AgentState message={msg({ id: "sd", role: "agent", text: SHORT, followups: ["Llenar los huecos de Camilo"], sources: [{ label: "Agenda · semana 51" }] })} /> },
      { id: "stopped", label: "Detenida", note: "stopped: se queda lo escrito y se avisa.", render: () => <AgentState message={msg({ id: "st", role: "agent", text: "Camilo tiene 6 huecos el", status: "stopped" })} /> },
      { id: "error", label: "Error", note: "error: el aviso en lugar del texto, con reintentar.", render: () => <AgentState message={msg({ id: "se", role: "agent", text: "No pude leer la agenda.", status: "error" })} /> },
    ],
  },
  inAction: {
    lead: "Una conversación de la barbería: toca una sugerencia y responde de ejemplo.",
    hint: "Toca «Llenar los huecos de Camilo»",
    render: () => (
      <DocsChat seed={[SEED]} value={BARBER_CHAT}>
        <div className="w-full max-w-2xl">
          <SeededThread />
        </div>
      </DocsChat>
    ),
  },
  keyboard: [
    { key: "Tab", does: "recorre fuentes, acciones y sugerencias de la última respuesta" },
    { key: "Enter / Espacio", does: "envía la sugerencia o lanza la acción" },
  ],
  rules: [
    {
      title: "Un mensaje, no un documento",
      bad: { note: "Un informe en viñetas: los números se leen uno a uno.", render: () => <Thumb width={512} height={380} scale={0.5}><AgentState message={AS_DOCUMENT} /></Thumb> },
      good: { note: "Una frase con lo importante; los datos, en la tarjeta.", render: () => <Thumb width={512} height={380} scale={0.5}><AgentState message={AS_MESSAGE} /></Thumb> },
    },
    {
      title: "Dice de dónde sale",
      bad: { note: "Una cifra de la agenda sin fuente: no se puede comprobar.", render: () => <Thumb width={512} height={240} scale={0.55}><AgentState message={NO_SOURCES} /></Thumb> },
      good: { note: "La fuente debajo: se abre y se comprueba.", render: () => <Thumb width={512} height={240} scale={0.55}><AgentState message={WITH_SOURCES} /></Thumb> },
    },
  ],
  checks: [
    { id: "follow", title: "No arrastres a quien relee", detail: "El hilo sigue el final solo si la persona está abajo.", code: "<ChatThread conversation={c} />" },
    { id: "live", title: "La espera se anuncia", detail: "Pensando es role=\"status\": no añadas otra región viva.", code: 'status: "pending"' },
    { id: "sources", title: "Fuentes reales", detail: "Cada respuesta con datos dice de dónde salen.", code: 'sources={[{ label: "Agenda · semana 51" }]}' },
    { id: "last", title: "Solo la última conversa", detail: "Sugerencias y pregunta activas solo en el último mensaje.", code: "isLast" },
    { id: "plain", title: "Un mensaje, no un documento", detail: "Sin títulos ni tablas en el texto: para datos, `card`.", code: 'card={{ kind: "bars", … }}' },
  ],
  history: [MOLD_HISTORY, { date: "18 oct 2026", title: "Propuestas en el hilo", body: "Las respuestas traen cambios para aplicar y deshacer." }, { date: "29 sep 2026", title: "Nace ChatThread", body: "El hilo del chat conversacional." }],
};

/* ── ChatQuestionCard ──────────────────────────────────────────────────────────────────── */

export const BARBERS: ChatQuestion = { title: "¿Con quién quieres la cita?", options: ["Mateo", "Daniela", "Camilo"], details: { Mateo: { description: "Fade y diseños" }, Daniela: { description: "Barba y afeitado" }, Camilo: { description: "Corte clásico" } } };
export const SERVICES: ChatQuestion = { title: "¿Qué te vas a hacer?", hint: "Puedes elegir varios.", options: ["Corte clásico", "Arreglo de barba", "Diseño de cejas"], details: { "Corte clásico": { description: "30 min · $35.000" }, "Arreglo de barba": { description: "30 min · $30.000" }, "Diseño de cejas": { description: "15 min · $12.000" } }, multiple: { confirmLabel: "Continuar" } };
export const PRODUCTS: ChatQuestion = { title: "¿Qué productos agrego?", options: ["Cera mate", "Shampoo de barba", "Aceite para barba"], details: { "Cera mate": { description: "$18.000" }, "Shampoo de barba": { description: "$15.000" }, "Aceite para barba": { description: "$22.000" } }, multiple: { confirmLabel: "Agregar" }, quantity: { max: 9 } };
export const HOURS: ChatQuestion = { options: ["9:00 a. m.", "10:30 a. m.", "4:00 p. m."], otherPlaceholder: "Escribe otra hora" };

function Question({ question, active = true, answered }: { question: ChatQuestion; active?: boolean; answered?: string }) {
  const [answer, setAnswer] = React.useState<string | undefined>(answered);
  return (
    <div className="w-full max-w-md">
      <ChatQuestionCard question={{ ...question, answer }} active={active} onAnswer={setAnswer} />
    </div>
  );
}

const WORDY: ChatQuestion = { title: "¿Con quién quieres la cita?", options: ["Quiero que me atienda Mateo, el de los fades", "Prefiero a Daniela para la barba", "Me da igual, el que esté libre primero"] };

/** Dos preguntas seguidas del hilo: las dos activas (mal) o la vieja respondida (bien). */
function TwoQuestions({ bothActive }: { bothActive: boolean }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Question question={BARBERS} answered={bothActive ? undefined : "Mateo"} active={bothActive} />
      <Question question={{ ...HOURS, title: "¿A qué hora?" }} />
    </div>
  );
}

function BookingScene() {
  const [barber, setBarber] = React.useState<string | undefined>(undefined);
  const [hour, setHour] = React.useState<string | undefined>(undefined);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ChatQuestionCard question={{ ...BARBERS, answer: barber }} active={!barber} onAnswer={setBarber} />
      {barber && <ChatQuestionCard question={{ ...HOURS, title: `¿A qué hora con ${barber}?`, answer: hour }} active={!hour} onAnswer={setHour} />}
      {hour && (
        <div className="flex items-center justify-between gap-2 text-sm text-text-secondary">
          <span>Listo: {barber}, el sábado a las {hour}.</span>
          <Button variant="ghost" size="sm" onClick={() => { setBarber(undefined); setHour(undefined); }}>Otra vez</Button>
        </div>
      )}
    </div>
  );
}

export const chatQuestionCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que trae question decide la forma. Toca una.",
    items: [
      { id: "simple", label: "Sin título", note: "Opciones numeradas y «Otro», dentro de una respuesta.", code: '<ChatQuestionCard question={{ options, otherPlaceholder: "Escribe otra hora" }} active onAnswer={set} />', render: () => <Thumb width={400} height={320} scale={0.44}><Question question={HOURS} /></Thumb> },
      { id: "titled", label: "Con título", note: "La pregunta arriba y cada opción con su descripción.", code: '<ChatQuestionCard question={{ title: "¿Con quién…?", options, details }} … />', render: () => <Thumb width={400} height={320} scale={0.44}><Question question={BARBERS} /></Thumb> },
      { id: "multiple", label: "Varias", note: "multiple: se marcan varias y se confirman.", code: '<ChatQuestionCard question={{ …, multiple: { confirmLabel: "Continuar" } }} … />', render: () => <Thumb width={400} height={320} scale={0.44}><Question question={SERVICES} /></Thumb> },
      { id: "quantity", label: "Con cantidad", note: "quantity: cada elegida trae − cantidad +.", code: '<ChatQuestionCard question={{ …, quantity: { max: 9 } }} … />', render: () => <Thumb width={400} height={320} scale={0.44}><Question question={PRODUCTS} /></Thumb> },
    ],
  },
  anatomy: {
    lead: "La forma con título.",
    render: () => (
      <Pinned pins={["top-3 left-3", "top-3 right-3", "top-20 left-3", "bottom-3 left-3"]} className="w-full max-w-md">
        <Question question={{ ...BARBERS, hint: "Los tres atienden el sábado." }} />
      </Pinned>
    ),
    marks: ["La pregunta (`title`) y su ayuda (`hint`).", "La flecha para plegarla.", "Cada opción con su número (la tecla) y su descripción.", "«Otro»: escribir una respuesta que no está."],
  },
  states: {
    lead: "active y answer cambian lo que se puede hacer. Se recorren solos.",
    items: [
      { id: "active", label: "Activa", note: "La última pregunta: se toca o se pulsa su número.", render: () => <Question question={BARBERS} /> },
      { id: "answered", label: "Respondida", note: "answer: se pliega y deja lo elegido a la vista.", render: () => <Question question={BARBERS} answered="Daniela" /> },
      { id: "inactive", label: "Pasada", note: "active={false}: una pregunta vieja del hilo, solo lectura.", render: () => <Question question={BARBERS} active={false} /> },
    ],
  },
  inAction: { lead: "Armar una cita en el chat: barbero y luego la hora.", hint: "Pulsa 1, 2 o 3", render: () => <BookingScene /> },
  keyboard: [
    { key: "1 – 9", does: "elige la opción con ese número (si no estás escribiendo en otro sitio)" },
    { key: "Tab", does: "recorre las opciones, «Otro» y confirmar" },
    { key: "Enter", does: "en «Otro», envía lo escrito; en una opción, la elige" },
  ],
  rules: [
    {
      title: "Opciones cortas",
      bad: { note: "Frases enteras: la opción se lee como un mensaje, no como una respuesta.", render: () => <Thumb width={400} height={340} scale={0.55}><Question question={WORDY} /></Thumb> },
      good: { note: "El nombre basta; el detalle va en la descripción.", render: () => <Thumb width={400} height={340} scale={0.55}><Question question={BARBERS} /></Thumb> },
    },
    {
      title: "No repitas la pregunta",
      bad: { note: "El mensaje y la tarjeta dicen lo mismo dos veces.", render: () => <Thumb width={400} height={380} scale={0.5}><div className="flex w-full max-w-md flex-col gap-2"><p className="text-sm text-text-primary">¿Con quién quieres la cita?</p><Question question={BARBERS} /></div></Thumb> },
      good: { note: "La pregunta vive en el title de la tarjeta.", render: () => <Thumb width={400} height={380} scale={0.5}><Question question={BARBERS} /></Thumb> },
    },
    {
      title: "Una sola activa",
      bad: { note: "Dos preguntas abiertas: el 1 elige en las dos.", render: () => <Thumb width={400} height={600} scale={0.34}><TwoQuestions bothActive /></Thumb> },
      good: { note: "La vieja se pliega con su respuesta; solo la última escucha.", render: () => <Thumb width={400} height={600} scale={0.34}><TwoQuestions bothActive={false} /></Thumb> },
    },
  ],
  checks: [
    { id: "one-active", title: "Una sola activa", detail: "Solo la última pregunta escucha los números; las viejas van con active={false}.", code: "active={isLast && !answer}" },
    { id: "search", title: "Buscador desde ocho", detail: "Con listas largas pasa searchPlaceholder.", code: 'searchPlaceholder="Buscar servicio"' },
    { id: "title", title: "No repitas la pregunta", detail: "Si lleva title, el mensaje de arriba no la vuelve a decir.", code: 'title="¿Con quién quieres la cita?"' },
    { id: "sensitive", title: "Nada sensible dentro", detail: "Datos de pago o códigos van en una hoja aparte.", code: "<Sheet>…</Sheet>" },
    { id: "short", title: "Opciones cortas", detail: "El texto es la respuesta: «Mateo», no «Quiero con Mateo».", code: 'options={["Mateo", "Daniela"]}' },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "Sin atajos donde no hay teclado", body: "Los números 1, 2, 3 de cada opción no salen con el dedo." }, { date: "8 oct 2026", title: "Cantidad por opción", body: "quantity con − cantidad + para los productos de la reserva." }, { date: "29 sep 2026", title: "Nace ChatQuestionCard", body: "Preguntas con opciones numeradas dentro del chat." }],
};

/* ── ChatActionCard ────────────────────────────────────────────────────────────────────── */

export const MOVE: ChatAction = {
  id: "move",
  kind: "moveAppointment",
  title: "Mover la cita",
  rows: [
    { label: "Cliente", after: "Andrés Gómez" },
    { label: "Servicio", after: "Fade" },
    { label: "Cuándo", before: "vie, 19 de dic, 10:15 a. m.", after: "vie, 19 de dic, 4:30 p. m." },
    { label: "Barbero", before: "Mateo", after: "Camilo" },
  ],
  payload: {},
  status: "proposed",
};
const WITH_WARNING: ChatAction = { ...MOVE, warnings: ["Choca con: 4:30 p. m. · Julián Torres. Al aplicar, la agenda no dejará pisar esa cita."] };
const at = (status: ChatAction["status"], patch: Partial<ChatAction> = {}): ChatAction => ({ ...MOVE, status, ...patch });

const WITHOUT_BEFORE: ChatAction = { ...MOVE, rows: MOVE.rows.map(({ label, after }) => ({ label, after })) };

function ActionThumb({ action }: { action: ChatAction }) {
  return <Thumb width={420} height={400} scale={0.5}><Action action={action} /></Thumb>;
}

function ActionScene() {
  const [action, setAction] = React.useState<ChatAction>(WITH_WARNING);
  const run = (status: ChatAction["status"], next: ChatAction["status"], patch: Partial<ChatAction> = {}) => {
    setAction((current) => ({ ...current, status }));
    window.setTimeout(() => setAction((current) => ({ ...current, status: next, ...patch })), 700);
  };
  const settled = action.status !== "proposed" && action.status !== "applying" && action.status !== "undoing";
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ChatActionCard action={action} onApply={() => run("applying", "applied", { undo: { demo: true } })} onUndo={() => run("undoing", "undone")} onDiscard={() => setAction((current) => ({ ...current, status: "discarded" }))} />
      {settled && <Button variant="ghost" size="sm" className="self-start" onClick={() => setAction(WITH_WARNING)}>Volver a proponer</Button>}
    </div>
  );
}

function Action({ action }: { action: ChatAction }) {
  return (
    <div className="w-full max-w-md">
      <ChatActionCard action={action} onApply={noop} onUndo={noop} onDiscard={noop} onNavigate={noop} />
    </div>
  );
}

export const chatActionCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que trae la propuesta cambia la tarjeta. Toca una.",
    items: [
      { id: "plain", label: "Propuesta", note: "Qué cambia y los dos botones.", code: "<ChatActionCard action={action} onApply={apply} onDiscard={discard} />", render: () => <Thumb width={420} height={340} scale={0.42}><Action action={MOVE} /></Thumb> },
      { id: "warning", label: "Con aviso", note: "warnings: lo que cambia la decisión, un choque.", code: 'action={{ …, warnings: ["Choca con: 4:30 p. m. · Julián Torres…"] }}', render: () => <Thumb width={420} height={340} scale={0.42}><Action action={WITH_WARNING} /></Thumb> },
      { id: "readonly", label: "Solo lectura", note: "Sin onApply nadie la ejecuta: se muestra, sin botones.", code: "<ChatActionCard action={action} />", render: () => <Thumb width={420} height={340} scale={0.42}><div className="w-full max-w-md"><ChatActionCard action={MOVE} /></div></Thumb> },
    ],
  },
  anatomy: {
    lead: "Una propuesta que nada toca hasta aplicarla.",
    render: () => (
      <Pinned pins={["top-3 left-3", "top-16 left-3", "bottom-16 left-3", "bottom-3 left-3"]} className="w-full max-w-md">
        <Action action={WITH_WARNING} />
      </Pinned>
    ),
    marks: ["El título y el estado (Propuesta, Aplicada…).", "Las filas: lo de antes tachado y lo nuevo al lado.", "Los avisos (`warnings`).", "Aplicar o Descartar; aplicada, Deshacer."],
  },
  states: {
    lead: "action.status recorre la vida de la propuesta. Se recorren solos.",
    items: [
      { id: "proposed", label: "Propuesta", render: () => <Action action={at("proposed")} /> },
      { id: "applying", label: "Aplicando", note: "Los botones esperan.", render: () => <Action action={at("applying")} /> },
      { id: "applied", label: "Aplicada", note: "Con undo, sale Deshacer; con href, «Ver».", render: () => <Action action={at("applied", { undo: { demo: true }, href: "/calendario" })} /> },
      { id: "undone", label: "Deshecha", render: () => <Action action={at("undone")} /> },
      { id: "discarded", label: "Descartada", render: () => <Action action={at("discarded")} /> },
      { id: "failed", label: "Falló", note: "error dice por qué; Aplicar reintenta.", render: () => <Action action={at("failed", { error: "Camilo ya no tiene ese hueco." })} /> },
    ],
  },
  inAction: { lead: "Clipper propone mover la cita de Andrés: aplícala, deshazla o descártala.", hint: "Pulsa «Aplicar»", render: () => <ActionScene /> },
  keyboard: [
    { key: "Tab", does: "recorre Aplicar, Descartar y, aplicada, Deshacer y Ver" },
    { key: "Enter / Espacio", does: "pulsa el botón con el foco" },
  ],
  rules: [
    {
      title: "Lo de antes a la vista",
      bad: { note: "Solo lo nuevo: no se ve qué hora ni qué barbero se pierde.", render: () => <ActionThumb action={WITHOUT_BEFORE} /> },
      good: { note: "Lo de antes tachado y lo nuevo al lado: se revisa de un vistazo.", render: () => <ActionThumb action={MOVE} /> },
    },
    {
      title: "Lo que decide, en un aviso",
      bad: { note: "A las 4:30 ya está Julián y la tarjeta no lo dice.", render: () => <ActionThumb action={MOVE} /> },
      good: { note: "El choque va en warnings, antes de Aplicar.", render: () => <ActionThumb action={WITH_WARNING} /> },
    },
  ],
  checks: [
    { id: "before", title: "Lo de antes a la vista", detail: "Cada fila que cambia lleva before: sin él no se revisa.", code: '{ label: "Barbero", before: "Mateo", after: "Camilo" }' },
    { id: "touch", title: "Nada sin el toque", detail: "Aplicar es la confirmación; no lo hagas solo.", code: "onApply={apply}" },
    { id: "warnings", title: "Avisos que deciden", detail: "Un choque, un pago o un dato de salud van en warnings.", code: "warnings={[…]}" },
    { id: "undo", title: "Deshacer si se puede", detail: "Pasa undo al aplicar para que salga Deshacer.", code: "undo: { appointmentId }" },
    { id: "one", title: "Una tarjeta por cambio", detail: "Tres cambios, tres tarjetas que se aplican por separado.", code: "actions.map(…)" },
  ],
  history: [MOLD_HISTORY, { date: "18 oct 2026", title: "Nace ChatActionCard", body: "Clipper propone cambios con vista previa, aplicar y deshacer." }],
};

/* ── ChatPanel ─────────────────────────────────────────────────────────────────────────── */

export function Panel({ title, subtitle, initialOpen = true, chat = BARBER_CHAT }: { title?: string; subtitle?: string; initialOpen?: boolean; chat?: Partial<ChatContextValue> }) {
  const [open, setOpen] = React.useState(initialOpen);
  return (
    <DocsChat value={chat}>
      <DocsPanelHost
        content={
          <>
            <Button size="sm" className="self-start" variant={open ? "outline" : "default"} onClick={() => setOpen((value) => !value)}>{open ? "Cerrar el chat" : "Abrir el chat"}</Button>
            <p className="text-sm text-text-secondary">La agenda de hoy: al abrir el panel se estrecha, no se tapa.</p>
          </>
        }
      >
        <ChatPanel open={open} onOpenChange={setOpen} title={title} subtitle={subtitle} />
      </DocsPanelHost>
    </DocsChat>
  );
}

/** El panel abierto encima del modo agente: el mismo chat dos veces. */
function PanelOverScreen() {
  return (
    <DocsChat value={BARBER_CHAT}>
      <DocsPanelHost content={<div className="min-h-0 flex-1 overflow-hidden rounded-xl"><ChatScreen history={false} /></div>}>
        <ChatPanel open onOpenChange={noop} />
      </DocsPanelHost>
    </DocsChat>
  );
}

const PANEL_RULE = { width: 820, height: 560, scale: 0.35 } as const;

export const chatPanelVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo panel con dos cabeceras. Toca una.",
    items: [
      { id: "agent", label: "Agente IA", note: "Por defecto: Clipper sobre toda la plataforma.", code: "<ChatPanel open={open} onOpenChange={setOpen} />", render: () => <Thumb width={820} height={560} scale={0.25}><Panel /></Thumb> },
      { id: "help", label: "Ayuda", note: "«Pregúntame» del menú Ayuda: responde con el centro de ayuda.", code: '<ChatPanel title="Ayuda" subtitle="Centro de ayuda" … />', render: () => <Thumb width={820} height={560} scale={0.25}><Panel title="Ayuda" subtitle="Centro de ayuda de Barberlytics" /></Thumb> },
    ],
  },
  anatomy: {
    lead: "Un panel que se porta al ancla de AdminShell.",
    render: () => (
      <Pinned pins={["top-6 right-[40%]", "top-1/3 right-[20%]", "bottom-12 right-[20%]", "top-4 left-4"]} >
        <Thumb width={820} height={560} scale={0.5}><Panel /></Thumb>
      </Pinned>
    ),
    marks: ["La cabecera: el orbe, `title`, `subtitle`, pantalla completa, voz y cerrar.", "El saludo y las sugerencias o el hilo.", "La caja de escribir.", "La pantalla, que se estrecha."],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "open", label: "Abierto", render: () => <Thumb width={820} height={560} scale={0.46}><Panel /></Thumb> },
      { id: "closed", label: "Cerrado", note: "La pantalla recupera el ancho.", render: () => <Thumb width={820} height={560} scale={0.46}><Panel initialOpen={false} /></Thumb> },
    ],
  },
  inAction: { lead: "Clipper al lado de la agenda: pregúntale algo y la pantalla sigue a la vista.", hint: "Toca una sugerencia", render: () => <Panel /> },
  keyboard: [
    { key: "Escape", does: "cierra el panel" },
    { key: "Tab", does: "recorre la cabecera, el hilo y la caja" },
    { key: "Enter", does: "en la caja, envía" },
  ],
  rules: [
    {
      title: "Sugerencias de la pantalla",
      bad: { note: "Sin las de la barbería salen ideas de otro producto.", render: () => <Thumb {...PANEL_RULE}><Panel chat={GENERIC_CHAT} /></Thumb> },
      good: { note: "Preguntas de la barbería: huecos, clientes, ventas.", render: () => <Thumb {...PANEL_RULE}><Panel /></Thumb> },
    },
    {
      title: "Panel o modo agente, no ambos",
      bad: { note: "El panel sobre el modo agente: el mismo chat dos veces.", render: () => <Thumb {...PANEL_RULE}><PanelOverScreen /></Thumb> },
      good: { note: "El panel junto a la pantalla de trabajo, que sigue a la vista.", render: () => <Thumb {...PANEL_RULE}><Panel /></Thumb> },
    },
  ],
  checks: [
    { id: "provider", title: "Un solo ChatProvider", detail: "Panel y pantalla completa comparten conversaciones.", code: "<ChatProvider value={…}>" },
    { id: "slot", title: "Dentro del shell", detail: "Necesita el ancla de AdminShell para empujar la pantalla.", code: "<AdminShell>…<ChatPanel /></AdminShell>" },
    { id: "mobile", title: "Hoja en el celular", detail: "Por debajo de md es una hoja: revísalo a 375 px.", code: "resize_window 375" },
    { id: "one", title: "Panel o modo agente, no ambos", detail: "Es el mismo chat en dos sitios.", code: "open={!agentMode}" },
  ],
  history: [MOLD_HISTORY, { date: "29 sep 2026", title: "Nace ChatPanel", body: "El chat como panel lateral que estrecha la pantalla." }],
};

/* ── ChatScreen ────────────────────────────────────────────────────────────────────────── */

function Screen({ seeded, history = true, seed = HISTORY, chat = BARBER_CHAT }: { seeded: boolean; history?: boolean; seed?: readonly Conversation[]; chat?: Partial<ChatContextValue> }) {
  return (
    <DocsChat seed={seeded ? seed : undefined} value={chat}>
      <div className="h-[560px] w-full overflow-hidden rounded-2xl bg-background ai-mesh-agent">
        <ChatScreen history={history} />
      </div>
    </DocsChat>
  );
}

const ALL_UNREAD: readonly Conversation[] = HISTORY.map((conversation) => ({ ...conversation, unread: true }));
const SCREEN_RULE = { width: 900, height: 560, scale: 0.32 } as const;

export const chatScreenVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La pantalla completa del chat. Toca una.",
    items: [
      { id: "cover", label: "Portada", note: "Una conversación nueva: el orbe, el saludo, la caja y las ideas.", code: "<ChatScreen />", render: () => <Thumb width={900} height={560} scale={0.24}><Screen seeded={false} /></Thumb> },
      { id: "conversation", label: "Con conversación", note: "El hilo con el historial a la izquierda.", code: "<ChatScreen />", render: () => <Thumb width={900} height={560} scale={0.24}><Screen seeded /></Thumb> },
      { id: "no-history", label: "Sin historial", note: "history={false} si la app lo enseña en otro sitio.", code: "<ChatScreen history={false} />", render: () => <Thumb width={900} height={560} scale={0.24}><Screen seeded history={false} /></Thumb> },
    ],
  },
  anatomy: {
    lead: "Historial, hilo y caja en una pantalla.",
    render: () => (
      <Pinned pins={["top-4 left-4", "top-4 left-1/2", "bottom-6 left-1/2"]} >
        <Thumb width={900} height={560} scale={0.46}><Screen seeded /></Thumb>
      </Pinned>
    ),
    marks: ["El historial con «Nuevo chat»: se pliega y recuerda cómo lo dejaste.", "El hilo de la conversación activa.", "La caja de escribir, siempre abajo."],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "new", label: "Nueva", note: "Sin mensajes: la portada de Clipper.", render: () => <Thumb width={900} height={560} scale={0.42}><Screen seeded={false} /></Thumb> },
      { id: "thread", label: "Conversando", render: () => <Thumb width={900} height={560} scale={0.42}><Screen seeded /></Thumb> },
    ],
  },
  inAction: { lead: "El modo agente con las conversaciones de la barbería: cambia de chat en el historial o sigue la de la semana.", hint: "Toca «Clientes en riesgo de diciembre»", render: () => <Screen seeded /> },
  keyboard: [
    { key: "Tab", does: "recorre el historial, el hilo y la caja" },
    { key: "Enter", does: "abre una conversación del historial; en la caja, envía" },
  ],
  rules: [
    {
      title: "Ideas de la barbería",
      bad: { note: "La portada con ideas de otro producto: nadie las va a tocar.", render: () => <Thumb {...SCREEN_RULE}><Screen seeded={false} chat={GENERIC_CHAT} /></Thumb> },
      good: { note: "Las ideas son lo que se pregunta en la barbería.", render: () => <Thumb {...SCREEN_RULE}><Screen seeded={false} /></Thumb> },
    },
    {
      title: "El punto dice algo",
      bad: { note: "Todas con punto: ya no se sabe cuál trae novedad.", render: () => <Thumb {...SCREEN_RULE}><Screen seeded seed={ALL_UNREAD} /></Thumb> },
      good: { note: "Solo la que tiene una respuesta sin leer.", render: () => <Thumb {...SCREEN_RULE}><Screen seeded /></Thumb> },
    },
  ],
  checks: [
    { id: "mode", title: "Un modo, no una ruta", detail: "Va en config.agentView del AdminShell; la URL no cambia.", code: "agentView: <ChatScreen />" },
    { id: "nav", title: "La barra sigue navegando", detail: "Con agentSidebar=\"navigation\" tocar una pantalla sale del modo agente.", code: 'agentSidebar: "navigation"' },
    { id: "unread", title: "El punto dice algo", detail: "En el historial, sin leer o escribiendo; no lo uses de adorno.", code: "unread: true" },
    { id: "mobile", title: "Revisa a 375 px", detail: "El historial se pliega y la caja no se tapa con el teclado.", code: "resize_window 375" },
  ],
  history: [MOLD_HISTORY, { date: "17 oct 2026", title: "La portada de Clipper", body: "La conversación nueva arranca en la portada de la reserva." }, { date: "29 sep 2026", title: "Nace ChatScreen", body: "El chat a pantalla completa con historial." }],
};

/* ── ChatVoiceMode ─────────────────────────────────────────────────────────────────────── */

const VOICE_STATES: readonly { id: string; label: string; note: string; waves: ChatVoiceWavesState; live: boolean; line: string }[] = [
  { id: "idle", label: "En pausa", note: "state=\"idle\": el micrófono cerrado, las ondas casi quietas.", waves: "idle", live: false, line: "Toca las ondas para hablar" },
  { id: "listening", label: "Escuchando", note: "state=\"listening\": las ondas se levantan con cada palabra.", waves: "listening", live: true, line: "«Mueve la cita de Andrés al viernes»" },
  { id: "thinking", label: "Pensando", note: "state=\"thinking\": ondas cortas y rápidas mientras prepara la respuesta.", waves: "thinking", live: false, line: "Clipper está pensando…" },
  { id: "speaking", label: "Respondiendo", note: "Lee en voz alta (ondas de escucha con cada palabra) y vuelve a escuchar.", waves: "listening", live: true, line: "«Listo: viernes 4:30 p. m. con Camilo»" },
];

export function VoiceFrame({ waves, live, line, label }: { waves: ChatVoiceWavesState; live: boolean; line: string; label: string }) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <span className="inline-flex items-center gap-2 text-xs text-text-secondary">
        <span className={live ? "size-2 animate-pulse rounded-full bg-destructive motion-reduce:animate-none" : "size-2 rounded-full bg-text-muted"} />
        {label}
      </span>
      <ChatVoiceWaves state={waves} className="h-24 w-full" />
      <p className="text-balance text-center text-base font-semibold text-text-primary">{line}</p>
    </div>
  );
}

function VoiceTrigger({ appearance }: { appearance?: "immersive" | "page" }) {
  const [open, setOpen] = React.useState(false);
  const [said, setSaid] = React.useState<string | null>(null);
  return (
    <DocsChat value={BARBER_CHAT}>
      <div className="flex flex-col items-center gap-2">
        <Button variant="outline" onClick={() => setOpen(true)}>Hablar con Clipper</Button>
        {said && <p className="text-xs text-text-muted">Dijiste: «{said}»</p>}
        <ChatVoiceMode open={open} appearance={appearance} onClose={() => setOpen(false)} onWrite={(text) => { setSaid(text); setOpen(false); }} onSend={(text) => { setSaid(text); setOpen(false); }} />
      </div>
    </DocsChat>
  );
}

/** El fondo de cada apariencia con las ondas encima, en pequeño. */
function VoiceBackdrop({ appearance }: { appearance: "immersive" | "page" }) {
  return (
    <div className={appearance === "immersive" ? "dark ai-mesh-agent relative w-64 overflow-hidden rounded-2xl bg-background p-4 text-text-primary" : "relative w-64 overflow-hidden rounded-2xl bg-background p-4 text-text-primary"}>
      {appearance === "page" && <div aria-hidden className="chat-dots pointer-events-none absolute inset-0" />}
      <div className="relative">
        <VoiceFrame waves="listening" live label="Escuchando" line="«Huecos el sábado»" />
      </div>
    </div>
  );
}

const VOICE_SCRIPT: readonly { waves: ChatVoiceWavesState; live: boolean; label: string; line: string }[] = [
  { waves: "listening", live: true, label: "Escuchando", line: "«Mueve la cita de Andrés al viernes por la tarde»" },
  { waves: "thinking", live: false, label: "Pensando", line: "Clipper está pensando…" },
  { waves: "listening", live: true, label: "Clipper está hablando", line: "«Listo: viernes 4:30 p. m. con Camilo»" },
];
const VOICE_STEP_MS = 1800;

/** Una llamada simulada (sin micrófono ni voz real): lo dicho, la espera y la respuesta. */
function VoiceScene() {
  const [step, setStep] = React.useState(-1);
  React.useEffect(() => {
    if (step < 0 || step >= VOICE_SCRIPT.length) return;
    const timer = window.setTimeout(() => setStep((value) => value + 1), VOICE_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [step]);
  const current = VOICE_SCRIPT[step];
  const done = step >= VOICE_SCRIPT.length;
  return (
    <div className="relative flex w-full max-w-md flex-col items-center gap-4 overflow-hidden rounded-3xl border border-border/60 bg-background p-6 text-text-primary">
      <div aria-hidden className="chat-dots pointer-events-none absolute inset-0" />
      <div className="relative flex w-full flex-col items-center gap-4" aria-live="polite">
        {current ? (
          <VoiceFrame waves={current.waves} live={current.live} label={current.label} line={current.line} />
        ) : (
          <VoiceFrame waves="idle" live={false} label="En pausa" line={done ? "Cita movida: Andrés Gómez, viernes 4:30 p. m. con Camilo" : "Toca «Hablar» y pide un cambio de agenda"} />
        )}
        <Button size="sm" variant={done ? "outline" : "default"} disabled={Boolean(current)} onClick={() => setStep(0)}>{done ? "Otra vez" : "Hablar con Clipper"}</Button>
      </div>
    </div>
  );
}

export const chatVoiceModeVisual: DocVisual = {
  variants: {
    title: "Apariencias",
    lead: "Dos fondos para la misma pantalla de voz. Toca uno; ábrelos de verdad en Casos.",
    items: [
      { id: "immersive", label: "immersive", note: "Siempre oscuro, con la malla de IA.", code: "<ChatVoiceMode open={open} onClose={close} onWrite={write} onSend={send} />", render: () => <Thumb width={256} height={200} scale={0.72}><VoiceBackdrop appearance="immersive" /></Thumb> },
      { id: "page", label: "page", note: "El de Clipper: sigue el tema sobre la rejilla de puntos.", code: '<ChatVoiceMode appearance="page" … />', render: () => <Thumb width={256} height={200} scale={0.72}><VoiceBackdrop appearance="page" /></Thumb> },
    ],
  },
  cases: {
    lead: "Ábrelo a pantalla completa. Pide el micrófono la primera vez.",
    items: [
      { id: "immersive", label: "Inmersivo", note: "Escape o «Volver» cierran.", code: "<ChatVoiceMode open={open} onClose={close} onWrite={write} onSend={send} />", render: () => <VoiceTrigger /> },
      { id: "page", label: "Página de Clipper", note: "El de la app y la reserva.", code: '<ChatVoiceMode appearance="page" … />', render: () => <VoiceTrigger appearance="page" /> },
    ],
  },
  anatomy: {
    lead: "Lo que se ve en el centro de la pantalla de voz.",
    render: () => (
      <Pinned pins={["-top-2 left-1/4", "top-1/3 left-0", "bottom-0 left-0"]} className="w-full max-w-sm">
        <VoiceFrame waves="listening" live label="Escuchando" line="«Mueve la cita de Andrés al viernes»" />
      </Pinned>
    ),
    marks: ["El aviso de arriba: activo (punto rojo que late) o en pausa.", "Las ondas (ChatVoiceWaves): tocarlas pausa o retoma el micrófono.", "Lo oído o lo que responde; debajo va la píldora con micrófono, estado, Escribir y enviar."],
  },
  states: {
    lead: "Lo que muestran el aviso y las ondas en cada momento. Se recorren solos.",
    items: VOICE_STATES.map((state) => ({ id: state.id, label: state.label, note: state.note, render: () => <VoiceFrame waves={state.waves} live={state.live} label={state.label} line={state.line} /> })),
  },
  inAction: { lead: "Mover una cita hablando, desde la agenda: Clipper escucha, piensa y responde. Aquí se simula; en la app escucha el micrófono y responde en voz alta.", hint: "Pulsa «Hablar con Clipper»", render: () => <VoiceScene /> },
  keyboard: [
    { key: "Escape", does: "cierra el modo voz" },
    { key: "Tab", does: "recorre micrófono, Escribir, sugerencias y cerrar" },
    { key: "Enter / Espacio", does: "en las ondas o el micrófono, pausa o retoma la escucha" },
  ],
  rules: [
    {
      title: "El estado también se lee",
      bad: { note: "Solo ondas: ¿está oyendo, pensando o en pausa?", render: () => <div className="w-64"><ChatVoiceWaves state="listening" className="h-24 w-full" /></div> },
      good: { note: "«Escuchando» arriba y lo oído debajo.", render: () => <div className="w-64"><VoiceFrame waves="listening" live label="Escuchando" line="«Huecos el sábado con Camilo»" /></div> },
    },
    {
      title: "Lo sensible con puntos",
      bad: { note: "El código dicho en voz queda escrito a la vista de todos.", render: () => <div className="w-64"><VoiceFrame waves="listening" live label="Escuchando" line="«Mi código es 482 913»" /></div> },
      good: { note: "Con secret se oye, pero se muestra con puntos.", render: () => <div className="w-64"><VoiceFrame waves="listening" live label="Escuchando" line="«Mi código es ••• •••»" /></div> },
    },
  ],
  checks: [
    { id: "lang", title: "El idioma del provider", detail: "lang (es-CO) es en el que escucha y en el que lee en voz alta.", code: 'lang: "es-CO"' },
    { id: "permission", title: "Sin micrófono, una salida", detail: "Si se niega el permiso o no hay Web Speech, sale el aviso y Escribir.", code: "onWrite={(text) => setDraft(text)}" },
    { id: "secret", title: "Lo sensible con puntos", detail: "Un código o una tarjeta dichos en voz se muestran con secret.", code: "secret" },
    { id: "visible", title: "El estado también se lee", detail: "«Escuchando», «En pausa»: no solo el punto y las ondas.", code: "chat.voiceActive" },
    { id: "motion", title: "Quieto con «reducir movimiento»", detail: "Las ondas y el punto se calman con la preferencia activa.", code: "prefers-reduced-motion" },
  ],
  history: [{ date: "23 dic 2026", title: "La misma onda en la app", body: "En el teléfono la voz se mueve igual que en la web. Antes salía un orbe." }, MOLD_HISTORY, { date: "17 oct 2026", title: "La voz de Clipper", body: "appearance=\"page\" sobre la rejilla de puntos, como la reserva." }, { date: "29 sep 2026", title: "Nace ChatVoiceMode", body: "Modo voz a pantalla completa con reconocimiento del navegador." }],
};
