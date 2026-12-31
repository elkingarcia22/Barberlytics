import * as React from "react";
import { ChatActionCard, ChatComposer, ChatHistoryList, ChatQuestionCard, ChatPanel, ChatScreen, ChatThread, ChatVoiceMode, useActiveConversation, useChatActions, useChatState } from "@/components/chat";
import { Button } from "@/components/ui/button";
import type { ChatAction } from "@/lib/chat";
import { defineEntry, definePlayground } from "../types";
import { DocsChat, DocsPanelHost } from "./chatDocsHost";
import { SEED_CONVERSATION, SEED_HISTORY } from "./chatDocsData";
import { ACTION_STATUSES, ACTION_ERROR, ActionPlayground, QUESTION_FORMS, QuestionPlayground, THREAD_STATUSES, ThreadPlayground, VOICE_MOMENTS, VoicePlayground, type QuestionForm } from "./visuals/chatPlaygrounds";
import { Panel } from "./visuals/chatVisuals";
import { chatComposerVisual, chatThreadVisual, chatPanelVisual, chatScreenVisual, chatVoiceModeVisual, chatQuestionCardVisual, chatActionCardVisual } from "./visuals/chatVisuals";

function ComposerDemo(props: { news?: boolean; chips?: boolean; voice?: boolean; compact?: boolean; context?: boolean }) {
  const [value, setValue] = React.useState("");
  const [sent, setSent] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <ChatComposer
        value={value}
        onChange={setValue}
        onSend={(text) => setSent(text)}
        compact={props.compact}
        news={props.news ? { text: "Ya ejecuta acciones en **Agenda**.", onOpen: () => {} } : undefined}
        contextChip={props.context ? "Agenda · esta semana" : undefined}
        onRemoveContext={props.context ? () => {} : undefined}
        chips={props.chips ? ["Clientes nuevos esta semana", "¿Quiénes no vinieron?", "Huecos libres el sábado"] : undefined}
        onChip={setValue}
        onVoice={props.voice ? () => {} : undefined}
        connectors={[
          { id: "gmail", label: "Gmail", connected: true },
          { id: "slack", label: "Slack", connected: false },
          { id: "drive", label: "Google Drive", connected: true },
        ]}
        onAddConnectors={() => {}}
      />
      {sent && <p className="text-center text-xs text-text-muted">Enviado: «{sent}»</p>}
    </div>
  );
}

function ThreadDemo() {
  const conversation = useActiveConversation();
  if (!conversation) return null;
  return (
    <div className="w-full max-w-2xl">
      <ChatThread conversation={conversation} />
    </div>
  );
}

function PanelDemo() {
  const [open, setOpen] = React.useState(true);
  return (
    <DocsChat value={{ onOpenFull: () => {}, onOpenVoice: () => {} }}>
      <DocsPanelHost
        content={
          <>
            <Button className="self-start" variant={open ? "outline" : "default"} onClick={() => setOpen((value) => !value)}>
              {open ? "Cerrar el chat" : "Abrir el chat"}
            </Button>
            <p className="text-sm text-text-secondary">La pantalla: al abrir el panel se estrecha, no se tapa. Toca una sugerencia y responde de ejemplo.</p>
          </>
        }
      >
        <ChatPanel open={open} onOpenChange={setOpen} />
      </DocsPanelHost>
    </DocsChat>
  );
}

function ScreenDemo({ seeded }: { seeded: boolean }) {
  return (
    <DocsChat seed={seeded ? [SEED_CONVERSATION] : undefined} value={{ news: { text: "Ya ejecuta acciones en **Agenda**.", onOpen: () => {} }, onOpenVoice: () => {} }}>
      <div className="h-[640px] w-full overflow-hidden rounded-2xl border border-border/60 bg-background ai-mesh-agent">
        <ChatScreen />
      </div>
    </DocsChat>
  );
}

function HistoryDemo() {
  const { activeId } = useChatState();
  const actions = useChatActions();
  return (
    <div className="w-64 rounded-2xl border border-border/60 bg-surface p-3">
      <ChatHistoryList activeId={activeId} onSelect={actions.setActive} onNew={actions.newConversation} onRemove={actions.remove} />
    </div>
  );
}

function VoiceDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <DocsChat>
      <Button onClick={() => setOpen(true)}>Abrir el modo voz</Button>
      <ChatVoiceMode open={open} onClose={() => setOpen(false)} onWrite={() => {}} onSend={() => {}} />
    </DocsChat>
  );
}

export const chatComposerEntry = defineEntry({
  id: "chat-composer",
  name: "ChatComposer",
  group: "ai",
  description: {
    es: "La caja de escribir del chat: el borde que recorre y la malla al enfocar, Enter envía y Shift+Enter baja de línea, el «+» con conectores y archivos (⌘U), Voz y el botón de enviar con halo. Encima, chips para arrancar; dentro, el aviso de novedad y la pastilla de contexto.",
    en: "The chat input: moving border and mesh on focus, Enter sends and Shift+Enter breaks the line, the “+” menu with connectors and files (⌘U), Voice and the send button with its halo. Starter chips above; the news banner and context chip inside.",
  },
  importPath: 'import { ChatComposer } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatComposer.tsx",
  status: "beta",
  tags: ["ia", "chat", "formulario"],
  playground: definePlayground({
    controls: {
      news: { type: "boolean", label: "Aviso de novedad", default: true },
      chips: { type: "boolean", label: "Chips de arranque", default: true },
      voice: { type: "boolean", label: "Botón Voz", default: true },
      context: { type: "boolean", label: "Pastilla de contexto", default: false },
      compact: { type: "boolean", label: "Compacto", default: false },
    },
    layout: "center",
    render: (values) => <ComposerDemo news={Boolean(values.news)} chips={Boolean(values.chips)} voice={Boolean(values.voice)} context={Boolean(values.context)} compact={Boolean(values.compact)} />,
    code: (values) => `<ChatComposer
  value={value}
  onChange={setValue}
  onSend={(text, files) => send(text, files)}${values.news ? '\n  news={{ text: "Ya ejecuta acciones en **Agenda**.", onOpen: openChangelog }}' : ""}${values.chips ? '\n  chips={["Clientes nuevos esta semana", "¿Quiénes no vinieron?"]}\n  onChip={setValue}' : ""}${values.voice ? "\n  onVoice={openVoiceMode}" : ""}${values.context ? '\n  contextChip="Agenda · esta semana"\n  onRemoveContext={clearContext}' : ""}${values.compact ? "\n  compact" : ""}
  connectors={connectors}
  onAddConnectors={openConnectors}
/>`,
  }),
  examples: [],
  props: [
    { name: "value / onChange", type: "string / (value) => void", description: "El texto, controlado." },
    { name: "onSend", type: "(text, files) => void", description: "Con el texto recortado y los archivos; la caja se vacía sola." },
    { name: "news", type: "ChatNews", description: "El aviso «Nuevo» encima del texto, con «Ver qué cambió» y cerrar." },
    { name: "contextChip", type: "string", description: "El objeto sobre el que responde el agente." },
    { name: "connectors / onToggleConnector / onAddConnectors", type: "ChatConnector[] / …", description: "El submenú Conectores del «+», con interruptores." },
    { name: "onVoice", type: "() => void", description: "Sin esto no hay botón Voz." },
    { name: "chips / onChip", type: "string[] / (text) => void", description: "Preguntas para arrancar, encima de la caja." },
    { name: "compact", type: "boolean", default: "false", description: "Una fila, para el pie de un hilo." },
    { name: "maxFiles / maxSizeMb", type: "number", default: "10 / 25", description: "Los límites del adjunto; se muestran en el menú." },
    { name: "attach", type: "boolean", default: "true", description: "Si se puede adjuntar; apagado no hay botón." },
    { name: "attachKind", type: '"files" | "photos"', default: '"files"', description: "Qué se adjunta: el menú «+» con conectores y documentos, o un botón de imagen. Ese botón abre la galería o la cámara y deja las fotos en miniatura (la nota para el barbero en la reserva)." },
    { name: "placeholder", type: "string", description: "Texto de ayuda del campo vacío." },
    { name: "disabled", type: "boolean", default: "false", description: "Bloquea el envío, por ejemplo mientras se espera una respuesta." },
    { name: "autoFocus", type: "boolean", default: "false", description: "Pone el foco en el campo al aparecer." },
    { name: "inputRef", type: "React.Ref<HTMLTextAreaElement>", description: "Acceso al campo, para devolverle el foco desde fuera." },
    { name: "onRemoveContext", type: "() => void", description: "Quita el contexto adjunto. Sin él, la ficha del contexto no ofrece quitarlo." },
    { name: "disclaimer", type: "boolean", default: "true", description: "Muestra bajo el campo el aviso de que el agente puede cometer errores." },
  ],
  choose: {
    when: ["La persona escribe al agente, adjunta archivos o dicta."],
    instead: [
      { need: "Es un campo de texto normal", use: "textarea" },
      { need: "Hace falta el chat entero", use: "chat-panel" },
    ],
  },
  guidelines: {
    do: ["Una sola caja por pantalla: es la misma en el panel, en pantalla completa y al volver de la voz.", "Deja el aviso «puede cometer errores» salvo en un pie muy apretado."],
    dont: ["No metas el aviso de novedad en el panel: ahí no cabe; va en la pantalla completa.", "No la uses como buscador: para buscar está GlobalSearch."],
  },
  related: ["chat-thread", "chat-panel", "chat-screen", "chat-voice-mode"],
  visual: chatComposerVisual,
});

export const chatThreadEntry = defineEntry({
  id: "chat-thread",
  name: "ChatThread",
  group: "ai",
  description: {
    es: "El hilo: las preguntas a la derecha (copiar, editar y reenviar desde ahí) y las respuestas con el destello del agente. Se escriben solas y se pueden detener. Una respuesta trae fuentes, una tarjeta con datos, una pregunta con opciones numeradas y un enlace. También trae las acciones: copiar, útil o no, regenerar, leer en voz alta.",
    en: "The thread: questions on the right (copy, edit and resend from there) and answers with the orb, which type themselves and can be stopped. An answer carries sources, a data card, a numbered-option question, a link and the actions: copy, useful or not, regenerate, read aloud.",
  },
  importPath: 'import { ChatThread, ChatProvider } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatThread.tsx",
  status: "beta",
  tags: ["ia", "chat", "mensajes"],
  playground: definePlayground({
    controls: {
      status: { type: "select", label: "Estado de la respuesta", options: THREAD_STATUSES, default: "done" },
      sources: { type: "boolean", label: "Fuentes", default: true },
      card: { type: "boolean", label: "Tarjeta con datos", default: true },
      followups: { type: "boolean", label: "Sugerencias para seguir", default: true },
    },
    layout: "stretch",
    render: ({ status, sources, card, followups }) => (
      <ThreadPlayground key={`${status}-${sources}-${card}-${followups}`} status={status as (typeof THREAD_STATUSES)[number]} sources={sources} card={card} followups={followups} />
    ),
    code: ({ status, sources, card, followups }) => {
      const fields = [
        `status: "${status}"`,
        sources ? 'sources: [{ label: "Agenda · semana 51", detail: "Calendario › Chapinero" }]' : "",
        card ? 'card: { kind: "bars", title: "Ocupación por barbero", rows }' : "",
        followups ? 'followups: ["Llenar los huecos de Camilo", "¿Quién no ha vuelto este mes?"]' : "",
      ].filter(Boolean);
      return `// La respuesta del agente, dentro de la conversación del ChatProvider:
{ role: "agent", text: "Vas en **82 % de ocupación**…", ${fields.join(", ")} }

<ChatThread conversation={conversation} />`;
    },
  }),
  examples: [
    {
      id: "seeded",
      title: "Una conversación con todo",
      description: "Fuentes con su detalle al pasar, una tarjeta de barras, las sugerencias para seguir y la fila de acciones. Toca una sugerencia: se envía y responde de ejemplo.",
      layout: "center",
      code: `<ChatProvider value={{ store, backend, user, lang: "es-CO" }}>
  <ChatThread conversation={conversation} />
</ChatProvider>`,
      render: () => (
        <DocsChat seed={[SEED_CONVERSATION]}>
          <ThreadDemo />
        </DocsChat>
      ),
    },
  ],
  props: [
    { name: "conversation", type: "Conversation", description: "La conversación a mostrar (del almacén del ChatProvider)." },
    { name: "onMore", type: "(messageId, action) => void", description: "El menú «Más» de cada respuesta: compartir, crear tarea, reportar." },
  ],
  choose: {
    when: ["Se pintan las preguntas y las respuestas dentro de un chat propio."],
    instead: [
      { need: "Falta también donde escribir y el marco", use: "chat-panel" },
      { need: "Son comentarios entre personas", use: "comments-panel" },
    ],
  },
  guidelines: {
    do: ["Deja que el hilo siga el final solo mientras la persona lo mira; si subió a releer, no la muevas.", "Solo la última respuesta enseña sugerencias y deja contestar su pregunta."],
    dont: ["No pongas títulos ni tablas en una respuesta: es un mensaje, no un documento."],
  },
  related: ["chat-composer", "chat-panel", "chat-screen"],
  visual: chatThreadVisual,
});

export const chatPanelEntry = defineEntry({
  id: "chat-panel",
  name: "ChatPanel",
  group: "ai",
  description: {
    es: "El chat como panel lateral: se porta al ancla de AdminShell (la pantalla se estrecha, no se tapa) y flota a OVERLAY_INSET del borde. En el celular (por debajo de md) no hay sitio para estrechar nada: es una hoja a pantalla completa que sube por encima del contenido, con la cabecera y el cerrar a la vista. Arranca con el saludo, la caja y unas preguntas; con conversación, el hilo arriba y la caja abajo. Desde la cabecera: otra conversación o abrirla en pantalla completa.",
    en: "The chat as a side panel: it portals into the AdminShell anchor (the screen narrows instead of being covered) and floats OVERLAY_INSET from the edge. On phones (below md) there is no room to narrow anything: it is a full-screen sheet that slides up over the content, with the header and close button in view. Starts with the greeting, the box and a few questions; with a conversation, the thread on top and the box below. From the header: a new conversation or open it full screen.",
  },
  importPath: 'import { ChatPanel, ChatProvider } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatPanel.tsx",
  status: "beta",
  tags: ["ia", "chat", "portal", "shell"],
  playground: definePlayground({
    controls: {
      title: { type: "text", label: "Título", default: "", placeholder: "Clipper" },
      subtitle: { type: "text", label: "Subtítulo", default: "", placeholder: "Asistente de la plataforma" },
      open: { type: "boolean", label: "Abierto al empezar", default: true },
    },
    layout: "stretch",
    render: ({ title, subtitle, open }) => <Panel key={`${title}-${subtitle}-${open}`} title={title || undefined} subtitle={subtitle || undefined} initialOpen={open} />,
    code: ({ title, subtitle, open }) => {
      const attrs = [title ? `title="${title}"` : "", subtitle ? `subtitle="${subtitle}"` : ""].filter(Boolean);
      return `const [open, setOpen] = React.useState(${open});

<ChatPanel open={open} onOpenChange={setOpen}${attrs.length ? ` ${attrs.join(" ")}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "panel",
      title: "Dentro del shell",
      description: "Sustituye a AiAgentDrawer: mismo ancla, mismo movimiento, pero con conversación de verdad. «Pregúntame» del menú Ayuda abre este panel con el centro de ayuda como fuente.",
      layout: "stretch",
      code: `const [open, setOpen] = React.useState(false);

<ChatProvider value={{ store, backend, user, lang: "es-CO", onOpenFull: openAgentMode, onOpenVoice }}>
  <AdminShell config={config}>
    …
    <ChatPanel open={open} onOpenChange={setOpen} title="Ayuda" />
  </AdminShell>
</ChatProvider>`,
      render: () => <PanelDemo />,
    },
  ],
  props: [
    { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Abierto o cerrado; Escape cierra." },
    { name: "title / subtitle", type: "string", default: "«Clipper» / «Asistente de la plataforma»", description: "La cabecera; el chat de ayuda pone «Ayuda»." },
    { name: "onMore", type: '(messageId: string, action: "share" | "task" | "report") => void', description: "Las opciones del menú «Más» de cada respuesta." },
  ],
  choose: {
    when: ["Se conversa con el agente sin dejar la pantalla en la que se está."],
    instead: [
      { need: "La conversación es lo principal", use: "chat-screen" },
      { need: "Se habla en vez de escribir", use: "chat-voice-mode" },
    ],
  },
  guidelines: {
    do: ["Monta un solo ChatProvider en la app: el panel y la pantalla completa comparten conversaciones e historial."],
    dont: ["No abras el panel y el modo agente a la vez: es el mismo chat en dos sitios."],
  },
  related: ["chat-screen", "chat-composer", "chat-thread", "ai-agent-drawer"],
  visual: chatPanelVisual,
});

export const chatScreenEntry = defineEntry({
  id: "chat-screen",
  name: "ChatScreen",
  group: "ai",
  description: {
    es: "El chat a pantalla completa: lo que AdminShell enseña en modo «Clipper» cuando la app lo pasa en `config.agentView`. A la izquierda, el historial con «Nuevo chat» (ChatHistoryPanel), que se pliega a una tira; una conversación nueva arranca en la portada de Clipper —la misma de la reserva—: rejilla de puntos, orbe, nombre y saludo, la caja y las ideas numeradas debajo (ChatIdeas); con hilo, los mensajes ocupan la pantalla y la caja se queda abajo.",
    en: "The full-screen chat: what AdminShell shows in “Clipper” mode when the app passes it in `config.agentView`. A new conversation starts on Clipper's cover —the same as online booking—: dot grid, orb, name and greeting, the box and numbered ideas below (ChatIdeas); with a thread, the messages fill the screen and the box stays at the bottom. History lives in the sidebar (ChatHistoryList).",
  },
  importPath: 'import { ChatScreen, ChatHistoryList } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatScreen.tsx",
  status: "beta",
  tags: ["ia", "chat", "pantalla", "historial"],
  playground: definePlayground({
    controls: { seeded: { type: "boolean", label: "Con conversación", default: true } },
    layout: "stretch",
    render: (values) => <ScreenDemo key={String(values.seeded)} seeded={Boolean(values.seeded)} />,
    code: () => `// En la app: la pantalla trae su historial, así la barra lateral sigue navegando.
<AdminShell config={{ ...config, agentView: <ChatScreen />, agentSidebar: "navigation", mode, onModeChange }}>`,
  }),
  examples: [
    {
      id: "history",
      title: "El historial",
      description: "Hoy, Ayer, Últimos 7 días y Anteriores; el punto dice si hay respuesta sin leer o si el agente sigue escribiendo. Es lo que el sidebar enseña en modo agente.",
      layout: "center",
      code: `<ChatHistoryList activeId={activeId} onSelect={setActive} onNew={newConversation} onRemove={remove} />`,
      render: () => (
        <DocsChat seed={SEED_HISTORY}>
          <HistoryDemo />
        </DocsChat>
      ),
    },
  ],
  props: [
    { name: "history", type: "boolean", default: "true", description: "El historial a la izquierda, con «Nuevo chat»; se pliega y recuerda cómo lo dejaste." },
    { name: "onMore", type: "(messageId, action) => void", description: "El menú «Más» de cada respuesta." },
  ],
  choose: {
    when: ["Conversar con el agente es lo único que se hace, con su historial."],
    instead: [
      { need: "Se consulta mientras se trabaja en otra pantalla", use: "chat-panel" },
      { need: "Solo falta la bienvenida", use: "agent-view" },
    ],
  },
  guidelines: {
    do: ["Con `agentSidebar: \"navigation\"` la barra lateral sigue llevando a las pantallas y el historial vive junto al chat; tocar una pantalla sale del modo agente."],
    dont: ["No hagas una página con ruta para el chat: es un modo del shell, y la URL se queda donde estaba."],
  },
  related: ["chat-panel", "chat-thread", "chat-composer", "admin-shell"],
  visual: chatScreenVisual,
});

export const chatVoiceModeEntry = defineEntry({
  id: "chat-voice-mode",
  name: "ChatVoiceMode",
  group: "ai",
  description: {
    es: "El modo voz, a pantalla completa: en `immersive` siempre en oscuro con la malla de IA; en `page` (el de Clipper, lo usan la app y la reserva) sigue el tema sobre la rejilla de puntos. Las ondas escuchan con el reconocimiento de voz del navegador, lo dicho se lee grande, y al hacer una pausa llega la respuesta con sus dos botones (el detalle y la primera sugerencia). La píldora de abajo pausa, vuelve a escribir o envía. Sin micrófono lo dice y deja escribir.",
    en: "Voice mode, full screen: `immersive` is always dark with the AI mesh; `page` (Clipper's, used by the app and online booking) follows the theme over the dot grid. The orb listens through the browser's speech recognition, what you said reads large, and after a pause the answer arrives with its two buttons (the detail and the first follow-up). The pill below pauses, goes back to typing or sends. Without a microphone it says so and lets you type.",
  },
  importPath: 'import { ChatVoiceMode } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatVoiceMode.tsx",
  status: "beta",
  tags: ["ia", "chat", "voz", "diálogo"],
  playground: definePlayground({
    controls: {
      appearance: { type: "select", label: "Apariencia", options: ["immersive", "page"], default: "page" },
      moment: { type: "select", label: "Momento", options: VOICE_MOMENTS, default: "listening" },
      conversation: { type: "boolean", label: "Conversación (responde en voz alta)", default: true },
      secret: { type: "boolean", label: "Lo dicho con puntos", default: false },
    },
    layout: "stretch",
    render: ({ appearance, moment, conversation, secret }) => (
      <VoicePlayground appearance={appearance as "immersive" | "page"} moment={moment as (typeof VOICE_MOMENTS)[number]} conversation={conversation} secret={secret} />
    ),
    code: ({ appearance, conversation, secret }) => {
      const attrs = [appearance !== "immersive" ? `appearance="${appearance}"` : "", conversation ? 'conversation agentName="Clipper"' : "", secret ? "secret" : ""].filter(Boolean);
      return `// En la doc se simula: en la app escucha el micrófono y, en conversación, habla.
<ChatVoiceMode open={open} onClose={close} onWrite={write} onSend={send}${attrs.length ? ` ${attrs.join(" ")}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "voice",
      title: "Abrir el modo voz",
      description: "Pide permiso de micrófono la primera vez. En un navegador sin Web Speech enseña el aviso y el botón Escribir.",
      layout: "center",
      code: `<ChatVoiceMode open={open} onClose={close} onWrite={(text) => setDraft(text)} onSend={(text) => send(text)} />`,
      render: () => <VoiceDemo />,
    },
  ],
  props: [
    { name: "open / onClose", type: "boolean / () => void", description: "Abierto o cerrado; Escape cierra." },
    { name: "onWrite", type: "(text) => void", description: "«Escribir»: volver al chat con lo dicho." },
    { name: "onSend", type: "(text) => void", description: "Terminar: lo dicho (o la sugerencia elegida) va al chat." },
    { name: "appearance / backdrop", type: "\"immersive\" | \"page\" / ReactNode", default: "\"immersive\"", description: "`page` sigue el tema sobre la rejilla de puntos de Clipper; `backdrop` la sustituye." },
    { name: "ask", type: "(text: string) => Promise<ChatReply>", description: "Quién responde cuando se usa fuera de `ChatProvider` (así lo usa la reserva en línea)." },
    { name: "lang", type: "string", default: '"es-CO"', description: "Idioma en el que se escucha. Dentro del chat, el del chat." },
    { name: "conversation", type: "boolean", default: "false", description: "Conversación por voz: la respuesta se dice en voz alta y luego vuelve a escuchar. Sin esto, la respuesta queda escrita." },
    { name: "agentName", type: "string", description: "Quién habla en conversación («Clipper está hablando»)." },
    { name: "secret", type: "boolean", default: "false", description: "Muestra lo dicho con puntos: un código o una tarjeta." },
    { name: "opening", type: "() => Promise<ChatReply>", description: "En conversación, el saludo con el que el asistente abre antes de escuchar." },
  ],
  choose: {
    when: ["La persona habla con el agente y escucha la respuesta."],
    instead: [
      { need: "Escribe o solo dicta un mensaje", use: "chat-composer" },
      { need: "Consulta sin dejar la pantalla", use: "chat-panel" },
    ],
  },
  guidelines: {
    do: ["Usa `lang` del ChatProvider (`es-CO`, `en-US`): es el idioma en que escucha y en que lee en voz alta."],
    dont: ["No lo abras desde el panel en un contenedor angosto sin sitio: es a pantalla completa."],
  },
  related: ["chat-composer", "chat-panel"],
  visual: chatVoiceModeVisual,
});

function QuestionDemo({ question }: { question: React.ComponentProps<typeof ChatQuestionCard>["question"] }) {
  const [answer, setAnswer] = React.useState<string | undefined>(undefined);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ChatQuestionCard question={{ ...question, answer }} active onAnswer={setAnswer} />
      {answer && (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setAnswer(undefined)}>
          Volver a preguntar
        </Button>
      )}
    </div>
  );
}

export const chatQuestionCardEntry = defineEntry({
  id: "chat-question-card",
  name: "ChatQuestionCard",
  group: "ai",
  description: {
    es: "Una pregunta del agente con opciones numeradas: se contesta tocando, con la tecla del número o escribiendo en «Otro». Con título es una tarjeta completa. Arriba van la pregunta y su ayuda, con la flecha para plegarla, y hay buscador para listas largas. Cada opción lleva descripción y bandera o foto, y se pueden marcar varias con un botón para confirmar. Respondida, se pliega y deja lo elegido.",
    en: "An agent question with numbered options: answered by tapping, by the number key or by typing in “Other”. With a title it's a full card. The question and its hint sit on top with the arrow to collapse it, plus a search box for long lists. Each option has a description and a flag or photo, and several can be picked with a button to confirm. Answered, it collapses and keeps what was chosen.",
  },
  importPath: 'import { ChatQuestionCard } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatQuestionCard.tsx",
  status: "beta",
  tags: ["ia", "chat", "pregunta", "opciones", "lista"],
  playground: definePlayground({
    controls: {
      form: { type: "select", label: "Forma", options: QUESTION_FORMS, default: "titled" },
      hint: { type: "text", label: "Ayuda (hint)", default: "Los tres atienden el sábado.", placeholder: "Sin ayuda" },
      other: { type: "boolean", label: "Con «Otro»", default: true },
      active: { type: "boolean", label: "Se puede responder", default: true },
    },
    layout: "stretch",
    render: ({ form, hint, other, active }) => <QuestionPlayground key={`${form}-${hint}-${other}-${active}`} form={form as QuestionForm} hint={hint} other={other} active={active} />,
    code: ({ form, hint, other, active }) => {
      const shape: Record<QuestionForm, string> = {
        simple: 'options: ["9:00 a. m.", "10:30 a. m.", "4:00 p. m."]',
        titled: 'title: "¿Con quién quieres la cita?", options: ["Mateo", "Daniela", "Camilo"], details',
        multiple: 'title: "¿Qué te vas a hacer?", options, details, multiple: { confirmLabel: "Continuar" }',
        quantity: 'title: "¿Qué productos agrego?", options, details, multiple: { confirmLabel: "Agregar" }, quantity: { max: 9 }',
      };
      const fields = [shape[form as QuestionForm], hint ? `hint: "${hint}"` : "", other ? 'otherPlaceholder: "Escribe otra opción"' : ""].filter(Boolean);
      return `<ChatQuestionCard
  question={{ ${fields.join(", ")} }}
  active={${active ? "isLast && !answered" : "false"}}
  onAnswer={answer}
/>`;
    },
  }),
  examples: [
    {
      id: "rich",
      title: "Lista con buscador y descripción",
      description: "La pregunta como título, el buscador y cada opción con su bandera o su descripción. Escribe en el buscador o pulsa un número.",
      layout: "center",
      code: `<ChatQuestionCard
  active
  onAnswer={setAnswer}
  question={{
    title: "¿De qué país es el celular?",
    options: ["Colombia", "México", "Chile", "Argentina", "Perú"],
    details: { Colombia: { emoji: "🇨🇴" }, México: { emoji: "🇲🇽" }, Chile: { emoji: "🇨🇱" }, Argentina: { emoji: "🇦🇷" }, Perú: { emoji: "🇵🇪" } },
    searchPlaceholder: "Buscar país",
  }}
/>`,
      render: () => (
        <QuestionDemo
          question={{
            title: "¿De qué país es el celular?",
            options: ["Colombia", "México", "Chile", "Argentina", "Perú"],
            details: { Colombia: { emoji: "🇨🇴" }, México: { emoji: "🇲🇽" }, Chile: { emoji: "🇨🇱" }, Argentina: { emoji: "🇦🇷" }, Perú: { emoji: "🇵🇪" } },
            searchPlaceholder: "Buscar país",
          }}
        />
      ),
    },
    {
      id: "multiple",
      title: "Varias a la vez y «Otro»",
      description: "Se marcan varias y se confirman con el botón; «Otro» deja escribir la respuesta.",
      layout: "center",
      code: `<ChatQuestionCard question={{ title: "¿Qué te vas a hacer?", hint: "Puedes elegir varios.", options, details, multiple: { confirmLabel: "Continuar" } }} active onAnswer={setAnswer} />`,
      render: () => (
        <QuestionDemo
          question={{
            title: "¿Qué te vas a hacer?",
            hint: "Puedes elegir varios.",
            options: ["Corte clásico", "Arreglo de barba", "Diseño de cejas"],
            details: { "Corte clásico": { description: "30 min · desde $35.000" }, "Arreglo de barba": { description: "30 min · desde $30.000" }, "Diseño de cejas": { description: "15 min · desde $12.000" } },
            multiple: { confirmLabel: "Continuar" },
          }}
        />
      ),
    },
    {
      id: "quantity",
      title: "Varias con cantidad",
      description: "Con quantity, cada opción elegida trae su − cantidad +; la respuesta llega como «Cera mate × 2 · Shampoo» (splitQuantity la separa).",
      layout: "center",
      code: `<ChatQuestionCard question={{ title: "¿Qué productos agrego?", options, details, multiple: { confirmLabel: "Agregar" }, quantity: { max: 9 } }} active onAnswer={setAnswer} />`,
      render: () => (
        <QuestionDemo
          question={{
            title: "¿Qué productos agrego?",
            hint: "Lo recoges el día de tu cita.",
            options: ["Cera mate", "Shampoo de barba", "Aceite para barba"],
            details: { "Cera mate": { description: "$18.000" }, "Shampoo de barba": { description: "$15.000" }, "Aceite para barba": { description: "$22.000" } },
            multiple: { confirmLabel: "Agregar" },
            quantity: { max: 9 },
          }}
        />
      ),
    },
    {
      id: "simple",
      title: "Sin título (en una respuesta del hilo)",
      description: "La forma corta que usa el chat de ayuda: solo las opciones numeradas y «Otro».",
      layout: "center",
      code: `<ChatQuestionCard question={{ options: ["Una", "Dos", "Tres"], otherPlaceholder: "Escribe cuántos" }} active onAnswer={setAnswer} />`,
      render: () => <QuestionDemo question={{ options: ["Una", "Dos", "Tres"], otherPlaceholder: "Escribe cuántos" }} />,
    },
  ],
  props: [
    { name: "question", type: "ChatQuestion", description: "Las opciones y, opcionales: title, hint, details (descripción, emoji o image por opción), searchPlaceholder, multiple { confirmLabel }, quantity { max } (con multiple), otherLabel, otherPlaceholder y answer." },
    { name: "active", type: "boolean", description: "Se puede responder: es la última pregunta de la conversación." },
    { name: "onAnswer", type: "(option: string) => void", description: "La opción elegida; con multiple, las elegidas unidas por « · » (CHAT_MULTIPLE_SEPARATOR)." },
  ],
  choose: {
    when: ["El agente necesita un dato y hay respuestas probables."],
    instead: [
      { need: "Propone un cambio para aplicar", use: "chat-action-card" },
      { need: "Es un formulario normal", use: "radio-card-group" },
    ],
  },
  guidelines: {
    do: ["Úsala para cada elección dentro de una conversación: es más chat que meter un formulario en el hilo.", "Pon buscador cuando la lista pase de unas ocho opciones.", "Lo que se escribe (un teléfono, un código, un nombre) va en la caja del chat, no en la tarjeta."],
    dont: ["No metas formularios dentro de la tarjeta: para datos sensibles (una tarjeta de pago) abre una hoja aparte.", "No repitas la pregunta en un mensaje y en el título: el título ya es la pregunta."],
  },
  related: ["chat-thread", "chat-composer", "chip"],
  visual: chatQuestionCardVisual,
});

const MOVE_ACTION: ChatAction = {
  id: "demo",
  kind: "moveAppointment",
  title: "Mover la cita",
  rows: [
    { label: "Cliente", after: "Andrés Gómez" },
    { label: "Servicio", after: "Fade" },
    { label: "Cuándo", before: "vie, 19 de dic, 10:15 a. m.", after: "vie, 19 de dic, 4:30 p. m." },
    { label: "Barbero", before: "Mateo", after: "Camilo" },
  ],
  warnings: ["Choca con: 4:30 p. m. · Julián Torres. Al aplicar, la agenda no dejará pisar esa cita."],
  payload: {},
  status: "proposed",
};

/** La demo recorre los estados sin tocar nada: aplicar, deshacer, descartar. */
function ActionDemo() {
  const [action, setAction] = React.useState<ChatAction>(MOVE_ACTION);
  const run = (status: ChatAction["status"], next: ChatAction["status"], patch: Partial<ChatAction> = {}) => {
    setAction((current) => ({ ...current, status }));
    window.setTimeout(() => setAction((current) => ({ ...current, status: next, ...patch })), 600);
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ChatActionCard
        action={action}
        onApply={() => run("applying", "applied", { undo: { demo: true } })}
        onUndo={() => run("undoing", "undone")}
        onDiscard={() => setAction((current) => ({ ...current, status: "discarded" }))}
      />
      {action.status !== "proposed" && action.status !== "applying" && action.status !== "undoing" && (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setAction(MOVE_ACTION)}>
          Volver a proponer
        </Button>
      )}
    </div>
  );
}

export const chatActionCardEntry = defineEntry({
  id: "chat-action-card",
  name: "ChatActionCard",
  group: "ai",
  description: {
    es: "Un cambio que el agente propone y la persona aplica: qué cambia (lo de antes tachado, lo nuevo al lado), los avisos y «Aplicar» o «Descartar». Nada se toca hasta aplicar; aplicado, queda «Deshacer» y el enlace para verlo. Es como Clipper mueve, crea o cancela citas, bloquea ratos y anota en la ficha.",
    en: "A change the agent proposes and the person applies: what changes (the old value struck through, the new one beside it), the warnings and “Apply” or “Discard”. Nothing is touched until applied; once applied, “Undo” and a link to see it remain. It's how Clipper moves, creates or cancels appointments, blocks time and adds client notes.",
  },
  importPath: 'import { ChatActionCard } from "@/components/chat"',
  sourcePath: "src/components/chat/ChatActionCard.tsx",
  status: "beta",
  tags: ["ia", "chat", "accion", "propuesta", "deshacer", "agente"],
  playground: definePlayground({
    controls: {
      status: { type: "select", label: "Estado", options: ACTION_STATUSES, default: "proposed" },
      warning: { type: "boolean", label: "Con aviso de choque", default: true },
      before: { type: "boolean", label: "Con el antes tachado", default: true },
      undo: { type: "boolean", label: "Se puede deshacer", default: true },
      link: { type: "boolean", label: "Enlace «Ver»", default: false },
    },
    layout: "stretch",
    render: ({ status, warning, before, undo, link }) => <ActionPlayground status={status as (typeof ACTION_STATUSES)[number]} warning={warning} before={before} undo={undo} link={link} />,
    code: ({ status, warning, before, undo, link }) => {
      const fields = [
        `status: "${status}"`,
        before ? 'rows: [{ label: "Cuándo", before: "vie, 19 de dic, 10:15 a. m.", after: "vie, 19 de dic, 4:30 p. m." }, …]' : 'rows: [{ label: "Cuándo", after: "vie, 19 de dic, 4:30 p. m." }, …]',
        warning ? 'warnings: ["Choca con: 4:30 p. m. · Julián Torres…"]' : "",
        undo ? 'undo: { appointmentId: "apt-andres" }' : "",
        link ? 'href: "/calendario"' : "",
        status === "failed" ? `error: "${ACTION_ERROR}"` : "",
      ].filter(Boolean);
      return `const action = { kind: "moveAppointment", title: "Mover la cita", ${fields.join(", ")} };

<ChatActionCard action={action} onApply={apply} onUndo={undo} onDiscard={discard}${link ? " onNavigate={navigate}" : ""} />`;
    },
  }),
  examples: [
    {
      id: "move",
      title: "Mover una cita, con un choque",
      description: "Aplica para ver el estado aplicado con «Deshacer»; descarta para cerrarla. En la app, el chat la pinta sola cuando la respuesta trae `actions`.",
      layout: "center",
      code: `<ChatActionCard action={action} onApply={apply} onUndo={undo} onDiscard={discard} onNavigate={navigate} />`,
      render: () => <ActionDemo />,
    },
  ],
  props: [
    { name: "action", type: "ChatAction", description: "title, rows ({ label, before?, after }), warnings?, status (proposed, applying, applied, discarded, undoing, undone, failed), undo?, href? y error?." },
    { name: "onApply", type: "() => void", description: "Aplicar (o intentar de nuevo si falló). Sin esto, la tarjeta solo muestra la propuesta." },
    { name: "onUndo", type: "() => void", description: "Deshacer; sale cuando está aplicada y trae `undo`." },
    { name: "onDiscard", type: "() => void", description: "Descartar la propuesta." },
    { name: "onNavigate", type: "(href: string) => void", description: "El enlace «Ver» al resultado, si trae `href`." },
  ],
  choose: {
    when: ["El agente propone un cambio y la persona decide si se aplica."],
    instead: [
      { need: "El agente hace una pregunta", use: "chat-question-card" },
      { need: "Es un hallazgo sin nada que aplicar", use: "ai-insight-card" },
    ],
  },
  guidelines: {
    do: ["Una tarjeta por cambio: si el agente propone tres, son tres tarjetas que se aplican por separado.", "Pon en los avisos lo que cambia la decisión (un choque, un dato de salud, un pago en línea)."],
    dont: ["No apliques nada sin el toque de la persona: la tarjeta es la confirmación.", "No escondas el antes: sin él no se puede revisar ni deshacer con confianza."],
  },
  related: ["chat-thread", "chat-question-card"],
  visual: chatActionCardVisual,
});

export const chatEntries = [chatComposerEntry, chatThreadEntry, chatQuestionCardEntry, chatActionCardEntry, chatPanelEntry, chatScreenEntry, chatVoiceModeEntry];
