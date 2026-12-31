import * as React from "react";
import { View } from "react-native";

import { createDemoBackend } from "@/lib/chat/demoBackend";
import { createChatStore } from "@/lib/chat/store";
import type { ChatAction, ChatMessage, ChatQuestion, Conversation } from "@/lib/chat/types";
import type { RecognizerOptions, VoiceEngine } from "@/lib/chat/voiceTypes";
import { AiAnalyzingState, AIButton, AiGeneratedBadge, AIInsightCard, AIPanel, AiSparkGlyph, ClipperOrb } from "~/vaho/ai";
import { ChatActionCard, ChatComposer, ChatHistory, ChatProvider, ChatQuestionCard, ChatScreen, ChatThread, ChatVoiceMode, useChatState, type ChatIdea } from "~/vaho/chat";
import { ChatAgentMessage } from "~/vaho/chat/ChatAgentMessage";
import { ChatUserMessage } from "~/vaho/chat/ChatUserMessage";
import { Card, Chip, Tag } from "~/vaho/data-display";
import { EmptyState, SaveIndicator, toast, type SaveStatus } from "~/vaho/feedback";
import { FilterChips } from "~/vaho/filters";
import { Input, Textarea } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { Live } from "../Live";
import { defineScenes } from "./types";

const nothing = () => undefined;
const say = (text: string) => () => void toast.success(text);
/** Una hora fija: las muestras no cambian con el reloj. */
const NOW = new Date(2026, 11, 16, 10, 20).getTime();
const HOUR_MS = 3_600_000;

// Chip

const SEGMENTS = [
  { id: "all", label: "Todos", count: 248 },
  { id: "frequent", label: "Frecuentes", count: 96 },
  { id: "risk", label: "En riesgo", count: 18 },
  { id: "new", label: "Nuevos", count: 12 },
] as const;

function Segments() {
  const [active, setActive] = React.useState<string>("risk");
  return (
    <View className="flex-row flex-wrap gap-2">
      {SEGMENTS.map(({ id, label, count }) => (
        <Chip key={id} role="radio" count={count} selected={active === id} onPress={() => setActive(id)}>
          {label}
        </Chip>
      ))}
    </View>
  );
}

function AppliedFilter() {
  const [isOn, setIsOn] = React.useState(true);
  if (!isOn) return <Button size="sm" variant="ghost" onPress={() => setIsOn(true)}>Poner el filtro</Button>;
  return <FilterChips filters={[{ id: "service", label: "Servicio: Fade", onRemove: () => setIsOn(false) }]} />;
}

function FrequentFilter() {
  const [isOn, setIsOn] = React.useState(true);
  if (!isOn) return <Button size="sm" variant="ghost" onPress={() => setIsOn(true)}>Poner el filtro</Button>;
  return <FilterChips filters={[{ id: "frequent", label: "Frecuentes", onRemove: () => setIsOn(false) }]} />;
}

// IA

function GenerateFlow() {
  const [loading, setLoading] = React.useState(false);
  const generate = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };
  return (
    <AIButton loading={loading} onPress={generate} helperText="Con las notas de sus últimas 5 visitas">
      Generar resumen
    </AIButton>
  );
}

const STEPS = ["Leyendo el archivo", "Detectando columnas", "Validando correos", "Preparando la importación"] as const;

function AnalyzingSteps() {
  const [step, setStep] = React.useState(0);
  return (
    <View className="gap-stack">
      <AiAnalyzingState title={STEPS[step]} detail="clientes.xlsx" progress={(step + 1) * 25} caption="Clipper revisa el archivo antes de crear los clientes." />
      <Button variant="outline" onPress={() => setStep((step + 1) % STEPS.length)}>
        Siguiente paso
      </Button>
    </View>
  );
}

function RefreshablePanel() {
  const [loading, setLoading] = React.useState(false);
  const refresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  };
  return (
    <AIPanel
      title="Hallazgos del mes"
      description="Con 412 citas de diciembre"
      loading={loading}
      actions={<Button size="sm" variant="outline" onPress={refresh}>Buscar de nuevo</Button>}
      footer={<Text size="xs" tone="muted">Clipper puede equivocarse. Revisa antes de actuar.</Text>}
    >
      <AIInsightCard type="insight" title="Mateo tiene la clientela más fiel" evidence="8 de cada 10 volvieron en un mes" />
      <AIInsightCard type="risk" confidence="medium" title="18 clientes frecuentes se pasaron de su fecha" />
    </AIPanel>
  );
}

const SAVE_DELAY_MS = 900;

function Autosave() {
  const [note, setNote] = React.useState("Prefiere tijera a los lados");
  const [status, setStatus] = React.useState<SaveStatus>("idle");
  React.useEffect(() => {
    if (status !== "saving") return;
    const timer = setTimeout(() => setStatus("saved"), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status, note]);
  return (
    <View className="gap-2">
      <Input
        value={note}
        onChangeText={(text) => {
          setNote(text);
          setStatus("saving");
        }}
        accessibilityLabel="Nota del cliente"
      />
      <SaveIndicator status={status} timestamp="10:42 a. m." />
    </View>
  );
}

// Preguntas y cambios propuestos

const HOURS: ChatQuestion = { options: ["9:00 a. m.", "10:30 a. m.", "4:00 p. m."], otherPlaceholder: "Escribe otra hora" };
const BARBERS: ChatQuestion = {
  title: "¿Con quién quieres la cita?",
  options: ["Mateo", "Daniela", "Camilo"],
  details: { Mateo: { description: "Fade y diseños" }, Daniela: { description: "Barba y afeitado" }, Camilo: { description: "Corte clásico" } },
};
const SERVICES: ChatQuestion = {
  title: "¿Qué te vas a hacer?",
  hint: "Puedes elegir varios.",
  options: ["Corte clásico", "Arreglo de barba", "Diseño de cejas"],
  details: { "Corte clásico": { description: "30 min · $35.000" }, "Arreglo de barba": { description: "30 min · $30.000" }, "Diseño de cejas": { description: "15 min · $12.000" } },
  multiple: { confirmLabel: "Continuar" },
};
const PRODUCTS: ChatQuestion = {
  title: "¿Qué productos agrego?",
  options: ["Cera mate", "Shampoo de barba", "Aceite para barba"],
  details: { "Cera mate": { description: "$18.000" }, "Shampoo de barba": { description: "$15.000" }, "Aceite para barba": { description: "$22.000" } },
  multiple: { confirmLabel: "Agregar" },
  quantity: { max: 9 },
};
const COUNTRIES: ChatQuestion = {
  title: "¿De qué país es el celular?",
  options: ["Colombia", "México", "Chile", "Argentina", "Perú"],
  details: { Colombia: { emoji: "🇨🇴" }, México: { emoji: "🇲🇽" }, Chile: { emoji: "🇨🇱" }, Argentina: { emoji: "🇦🇷" }, Perú: { emoji: "🇵🇪" } },
  searchPlaceholder: "Buscar país",
};
const SERVICES_OR_OTHER: ChatQuestion = { ...SERVICES, otherPlaceholder: "Escribe otro servicio" };

function CountryQuestion() {
  const [answer, setAnswer] = React.useState<string>();
  return <ChatQuestionCard active onAnswer={setAnswer} question={{ ...COUNTRIES, answer }} />;
}

function ServicesQuestion() {
  const [answer, setAnswer] = React.useState<string>();
  return <ChatQuestionCard active onAnswer={setAnswer} question={{ ...SERVICES_OR_OTHER, answer }} />;
}

function ProductsQuestion() {
  const [answer, setAnswer] = React.useState<string>();
  return <ChatQuestionCard active onAnswer={setAnswer} question={{ ...PRODUCTS, answer }} />;
}

function HoursQuestion() {
  const [answer, setAnswer] = React.useState<string>();
  return <ChatQuestionCard active onAnswer={setAnswer} question={{ ...HOURS, answer }} />;
}

/** Lo que pasa al tocar los botones de un cambio propuesto. */
const actionHandlers = (action: ChatAction, onChange: (next: ChatAction) => void) => ({
  onApply: () => onChange({ ...action, status: "applied", undo: {}, error: undefined }),
  onDiscard: () => onChange({ ...action, status: "discarded" }),
  onUndo: () => onChange({ ...action, status: "undone" }),
  onNavigate: say("Abre la agenda"),
});
/** Enviar deja la caja vacía, como en el chat. */
const sendAndClear = (setText: (text: string) => void) => (text: string) => {
  toast.success(`Enviaste «${text}»`);
  setText("");
};

const MOVE: ChatAction = {
  id: "mover",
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
  href: "/agenda",
};
const CLASH = "Choca con: 4:30 p. m. · Julián Torres. Al aplicar, la agenda no dejará pisar esa cita.";

function MoveAppointment() {
  const [action, setAction] = React.useState<ChatAction>({ ...MOVE, warnings: [CLASH] });
  const to = (next: Partial<ChatAction>) => () => setAction((current) => ({ ...current, ...next }));
  return (
    <ChatActionCard
      action={action}
      onApply={to({ status: "applied", undo: {} })}
      onUndo={to({ status: "undone" })}
      onDiscard={to({ status: "discarded" })}
      onNavigate={say("Abre la agenda")}
    />
  );
}

// Chat

const message = (id: string, role: ChatMessage["role"], text: string, rest: Partial<ChatMessage> = {}): ChatMessage => ({ id, role, text, createdAt: NOW, status: "done", ...rest });
const QUESTION = message("1", "user", "¿Cómo va la semana en Chapinero?");
const ANSWER = message("2", "agent", "Vas en **82 % de ocupación**, seis puntos más que la semana pasada. Mateo está casi lleno; Camilo tiene **6 huecos** el viernes por la tarde.", {
  card: {
    kind: "bars",
    title: "Ocupación por barbero",
    rows: [
      { label: "Mateo", value: 94, display: "94 %" },
      { label: "Daniela", value: 85, display: "85 %" },
      { label: "Camilo", value: 66, display: "66 %" },
    ],
  },
  sources: [
    { label: "Agenda · semana 51", detail: "Calendario › Chapinero" },
    { label: "Equipo", detail: "Mateo, Daniela y Camilo" },
  ],
  followups: ["Llenar los huecos de Camilo", "¿Quién no ha vuelto este mes?", "Comparar con la semana pasada"],
});
/** Sin hora de inicio: el contador de segundos no arranca y la muestra se queda quieta. */
const PENDING = message("3", "agent", "", { status: "pending", createdAt: Number.MAX_SAFE_INTEGER });
const STREAMING = message("4", "agent", "Camilo tiene **6 huecos** el viernes entre las 3 y las 7 de la tarde.", { status: "streaming" });
const STOPPED = message("5", "agent", "Camilo tiene 6 huecos el", { status: "stopped" });
const FAILED = message("6", "agent", "", { status: "error" });
const MESSAGES: readonly ChatMessage[] = [QUESTION, ANSWER];

const conversation = (id: string, title: string, updatedAt: number, messages: readonly ChatMessage[], unread = false): Conversation => ({ id, title, createdAt: updatedAt, updatedAt, messages, unread });
const TODAY = conversation("hoy", "La semana en Chapinero", NOW, MESSAGES);
const HISTORY: readonly Conversation[] = [
  TODAY,
  conversation("riesgo", "Clientes en riesgo de diciembre", NOW - 3 * HOUR_MS, MESSAGES, true),
  conversation("nomina", "Nómina de la quincena", NOW - 26 * HOUR_MS, MESSAGES),
];

const IDEAS: readonly ChatIdea[] = [
  { prompt: "¿Quién no ha vuelto este mes?" },
  { prompt: "Huecos libres el sábado" },
  { prompt: "Ventas de cera esta semana" },
  { prompt: "Clientes nuevos de Daniela" },
];

/** Un teléfono de mentira: la voz se ve sin micrófono. Cada muestra decide qué oye al abrir. */
const pretendVoice = (onStart: (options: RecognizerOptions) => void): VoiceEngine => ({
  canListen: () => true,
  createRecognizer: (options) => ({ start: () => onStart(options), stop: nothing }),
  speak: () => nothing,
});
const LISTENING = pretendVoice(nothing);
/** Va oyendo la frase sin darla por terminada: la muestra se queda escuchando. */
const HEARING: VoiceEngine = {
  canListen: () => true,
  createRecognizer: ({ onTranscript }) => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const hear = () => onTranscript("", "Huecos el sábado");
    return {
      start: () => {
        hear();
        timer = setInterval(hear, 1000);
      },
      stop: () => clearInterval(timer),
    };
  },
  speak: () => nothing,
};
const PAUSED = pretendVoice(({ onError }) => onError?.("interrupted"));
const DENIED = pretendVoice(({ onError }) => onError?.("denied"));
const HEARD = pretendVoice(({ onTranscript }) => onTranscript("¿Cómo va la semana en Chapinero?", ""));

const BACKEND = createDemoBackend({ delay: 700 });
const INSTANT = { reply: async () => ({ text: ANSWER.text }) };
const NEVER = { reply: () => new Promise<never>(nothing) };

interface SampleChatProps {
  conversations?: readonly Conversation[];
  voice?: VoiceEngine;
  backend?: React.ComponentProps<typeof ChatProvider>["backend"];
  children: React.ReactNode;
}

/** El chat con datos de muestra, en memoria. */
function SampleChat({ conversations = [], voice = LISTENING, backend = BACKEND, children }: SampleChatProps) {
  const [store] = React.useState(() => {
    const created = createChatStore({ persistence: null });
    created.setState(() => ({ conversations, activeId: conversations[0]?.id ?? null }));
    return created;
  });
  return (
    <ChatProvider store={store} backend={backend} userName="Mateo" ideas={IDEAS} voice={voice} onNavigate={say("Abre la agenda")}>
      {children}
    </ChatProvider>
  );
}

/** El hilo de hoy tal como va en la memoria del chat: si lo calificas, se marca. */
function TodayThread() {
  const { conversations } = useChatState();
  return <ChatThread conversation={conversations[0] ?? TODAY} onEdit={say("Corrige el mensaje")} />;
}

const REPLY_HANDLERS = { onFinish: nothing, onShown: nothing, onRegenerate: say("Clipper responde de nuevo"), onAnswer: say("Respuesta enviada"), onFeedback: say("Gracias por contarlo") };

export const AI_SCENES = defineScenes({
  chip: {
    tipos: {
      default: { hug: true, render: () => <Live start={false}>{(value, setValue) => <Chip icon={<ThemaIcon name="users" size="xs" tone="muted" />} selected={value} onPress={() => setValue(!value)}>Barbero: Mateo</Chip>}</Live> },
      primary: { hug: true, label: "Elegido", note: "Un filtro puesto: el chip se rellena.", render: () => <Live start={true}>{(value, setValue) => <Chip count={96} selected={value} onPress={() => setValue(!value)}>Frecuentes</Chip>}</Live> },
      ai: { hug: true, label: "De Clipper", note: "Lo que propone Clipper lleva su orbe delante, sin degradado en el texto.", render: () => <Live start={false}>{(value, setValue) => <Chip icon={<ClipperOrb size={16} />} selected={value} onPress={() => setValue(!value)}>Sugerido por Clipper</Chip>}</Live> },
      positive: { hug: true, label: "Positivo", note: "Algo que salió bien. En la app el tono lo lleva Tag, que no se toca.", render: () => <Tag label="Volvió a tiempo" tone="success" /> },
      warning: { hug: true, label: "Aviso", note: "Algo que pide mirar. También con Tag.", render: () => <Tag label="Lleva 45 días" tone="warning" /> },
      negative: { hug: true, label: "Negativo", note: "Algo que se perdió. También con Tag.", render: () => <Tag label="No vino" tone="danger" /> },
    },
    casos: {
      segments: { note: "Uno de un grupo, con cuántos hay. El lector dice cuál está elegido.", render: () => <Segments /> },
      applied: { note: "En la app lo pinta FilterChips: se quita al tocarlo, sin abrir la hoja de filtros.", render: () => <AppliedFilter /> },
      "ai-idea": { skip: "En la app un chip se elige, no lanza una acción: las ideas van en la portada del chat y sobre su caja." },
    },
    estados: {
      rest: { hug: true, note: "Se puede elegir.", render: () => <Live start={false}>{(value, setValue) => <Chip count={96} selected={value} onPress={() => setValue(!value)}>Frecuentes</Chip>}</Live> },
      selected: { hug: true, note: "Se rellena, vibra al tocarlo y el lector dice que está elegido.", render: () => <Live start={true}>{(value, setValue) => <Chip count={96} selected={value} onPress={() => setValue(!value)}>Frecuentes</Chip>}</Live> },
      removable: { note: "Con FilterChips, el chip entero es el botón: «Quitar Frecuentes».", render: () => <FrequentFilter /> },
      disabled: { skip: "En la app el chip no se deshabilita: el filtro que no aplica no se enseña." },
    },
  },
  "ai-button": {
    tipos: {
      primary: { hug: true, render: () => <AIButton onPress={say("Clipper prepara el resumen")}>Resumir con Clipper</AIButton> },
      secondary: { hug: true, note: "El filo con el degradado, quieto, y el orbe delante.", render: () => <AIButton variant="secondary" onPress={say("Clipper busca un horario")}>Sugerir horario</AIButton> },
      outline: { hug: true, render: () => <AIButton variant="outline" onPress={say("Clipper escribe el mensaje")}>Redactar mensaje</AIButton> },
      subtle: { hug: true, render: () => <AIButton variant="subtle" size="sm" onPress={say("Clipper te lo explica")}>Explicar</AIButton> },
    },
    casos: {
      "generate-flow": { note: "Al pulsar se bloquea, muestra el giro y dice «Generando…». Al terminar vuelve a su texto.", render: () => <GenerateFlow /> },
      icons: {
        hug: true,
        note: "leftIcon va delante y ocupa el lugar del orbe; rightIcon añade uno al final.",
        render: () => (
          <View className="gap-3">
            <AIButton leftIcon="analytics" onPress={say("Clipper analiza los resultados")}>Analizar resultados</AIButton>
            <AIButton variant="outline" rightIcon="arrowRight" onPress={say("Sigue al paso siguiente")}>Continuar</AIButton>
          </View>
        ),
      },
    },
    estados: {
      rest: { hug: true, render: () => <AIButton onPress={say("Clipper prepara el resumen")}>Resumir con Clipper</AIButton> },
      loading: { hug: true, note: "loading lo bloquea y cambia el texto por «Generando…», con el giro.", render: () => <AIButton loading>Resumir con Clipper</AIButton> },
      "outline-loading": { hug: true, note: "El giro ocupa el lugar del orbe mientras espera.", render: () => <AIButton variant="outline" loading>Redactar mensaje</AIButton> },
      disabled: { hug: true, render: () => <AIButton disabled>Resumir con Clipper</AIButton> },
    },
  },
  "ai-analyzing-state": {
    tipos: {
      panel: { note: "Cuando la espera ocupa la pantalla o la hoja.", render: () => <AiAnalyzingState title="Midiendo el ritmo de cada cliente" progress={55} detail="Clientes" caption="248 clientes de Chapinero." /> },
      inline: { note: "Una tarjeta que se rehace: el orbe y el titular.", render: () => <AiAnalyzingState variant="inline" title="Rehaciendo el resumen" /> },
    },
    casos: {
      "loader-card": { label: "Leyendo los datos", render: () => <AiAnalyzingState title="Revisando los datos…" progress={60} detail="Datos" caption="Leyendo 248 clientes" /> },
      "loader-inline": { label: "Escribiendo", render: () => <AiAnalyzingState variant="inline" title="Escribiendo la respuesta…" /> },
      sequence: { note: "El titular cambia con el avance y entra con un fundido: el trabajo se lee como pasos.", render: () => <AnalyzingSteps /> },
      indeterminate: { note: "Sin progress no hay barra: el orbe y el titular bastan para una espera corta.", render: () => <AiAnalyzingState title="Generando recomendaciones" caption="Suele tardar unos segundos." /> },
      inline: { label: "En línea", render: () => <AiAnalyzingState variant="inline" title="Reescribiendo la pregunta" /> },
    },
    estados: {
      indeterminate: { render: () => <AiAnalyzingState title="Preparando la propuesta" caption="Puede tardar unos segundos." /> },
      progress: { render: () => <AiAnalyzingState title="Leyendo las visitas" progress={20} detail="Visitas" /> },
      almost: { render: () => <AiAnalyzingState title="Buscando quién se pasó de su fecha" progress={85} detail="Retrasos" caption="Faltan 37 clientes." /> },
      inline: { render: () => <AiAnalyzingState variant="inline" title="Rehaciendo el resumen de Mateo Rojas" /> },
    },
  },
  "ai-generated-badge": {
    tipos: {
      label: {
        hug: true,
        note: "Junto al rótulo, no junto al título. Al tocarlo dice de dónde sale.",
        render: () => (
          <View className="gap-1.5">
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium" tone="secondary">Mensaje 1</Text>
              <AiGeneratedBadge />
            </View>
            <Text>Hola Andrés, te guardamos el sábado a las 9.</Text>
          </View>
        ),
      },
      field: {
        render: () => (
          <View className="gap-2">
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium">Nota de la visita</Text>
              <AiGeneratedBadge />
            </View>
            <Textarea defaultValue="Prefiere tijera a los lados y barba corta." accessibilityLabel="Nota de la visita" />
          </View>
        ),
      },
      list: {
        render: () => (
          <Card>
            <View className="gap-0.5">
              <View className="flex-row items-center gap-2">
                <Text size="sm" weight="medium" tone="secondary">Borrador 1</Text>
                <AiGeneratedBadge />
              </View>
              <Text>Te extrañamos, Julián.</Text>
            </View>
            <View className="gap-0.5">
              <Text size="sm" weight="medium" tone="secondary">Borrador 2</Text>
              <Text>Escrito por Daniela.</Text>
            </View>
          </Card>
        ),
      },
    },
    casos: {
      message: {
        render: () => (
          <View className="gap-2">
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium" tone="secondary">WhatsApp a Mateo Rojas</Text>
              <AiGeneratedBadge />
            </View>
            <Textarea defaultValue="¿Te guardamos el corte del viernes?" accessibilityLabel="WhatsApp a Mateo Rojas" />
          </View>
        ),
      },
      summary: {
        render: () => (
          <Card>
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium" tone="secondary">Sobre Santiago</Text>
              <AiGeneratedBadge note="Lo escribió Clipper con sus últimas 5 visitas." />
            </View>
            <Text>Prefiere fade bajo y la primera hora.</Text>
          </Card>
        ),
      },
    },
  },
  "ai-spark-glyph": {
    tipos: {
      panel: { hug: true, note: "A 42 puntos, con halo y anillo: el centro de una espera grande.", render: () => <View className="p-4"><AiSparkGlyph size={42} /></View> },
      inline: { hug: true, note: "A 18 puntos y sin halo, junto a un texto.", render: () => <View className="flex-row items-center gap-2"><AiSparkGlyph size={18} /><Text size="sm">Rehaciendo</Text></View> },
    },
    casos: {
      card: {
        note: "Con su texto al lado. Con scaled crece con la letra del sistema.",
        render: () => (
          <Card>
            <View className="flex-row items-center gap-2.5">
              <AiSparkGlyph size={18} scaled />
              <Text size="sm">Rehaciendo el resumen</Text>
            </View>
          </Card>
        ),
      },
      empty: {
        label: "Espera en la hoja",
        render: () => (
          <View className="items-center gap-6 py-8">
            <AiSparkGlyph size={42} />
            <Text weight="semibold">Preparando la ficha</Text>
          </View>
        ),
      },
    },
  },
  "clipper-orb": {
    tipos: {
      idle: { hug: true, note: "Con live gira despacio y respira. Sin él, el de siempre, va quieto.", render: () => <View className="p-8"><ClipperOrb size={96} live /></View> },
      listening: { hug: true, render: () => <View className="p-8"><ClipperOrb size={96} state="listening" live /></View> },
      thinking: { hug: true, render: () => <View className="p-8"><ClipperOrb size={96} state="thinking" live /></View> },
      bare: { hug: true, render: () => <View className="flex-row items-center gap-2"><ClipperOrb size={20} bare /><Text weight="semibold">Clipper</Text></View> },
    },
    casos: {
      small: {
        hug: true,
        note: "Con menos de 32 puntos pierde solo el halo y el anillo, para no ensuciar el texto.",
        render: () => (
          <View className="gap-3">
            <View className="flex-row items-center gap-2"><ClipperOrb size={16} /><Text size="sm">Escrito por Clipper</Text></View>
            <View className="flex-row items-center gap-2"><ClipperOrb size={24} /><Text weight="semibold">Clipper</Text></View>
          </View>
        ),
      },
    },
    estados: {
      idle: { hug: true, render: () => <View className="p-8"><ClipperOrb size={72} live /></View> },
      listening: { hug: true, render: () => <View className="p-8"><ClipperOrb size={72} state="listening" live /></View> },
      thinking: { hug: true, render: () => <View className="p-8"><ClipperOrb size={72} state="thinking" live /></View> },
    },
  },
  "save-indicator": {
    tipos: {
      full: { hug: true, note: "Lo normal, bajo el título del formulario.", render: () => <SaveIndicator status="saved" /> },
      timestamp: { hug: true, render: () => <SaveIndicator status="saved" timestamp="10:42 a. m." /> },
      label: { hug: true, render: () => <SaveIndicator status="saved" label="Horario guardado" /> },
      compact: { skip: "En la app siempre lleva su texto: el icono solo no dice qué pasó." },
    },
    casos: {
      statuses: {
        hug: true,
        note: "Cada estado trae icono, color y texto. En reposo no se pinta.",
        render: () => (
          <View className="gap-3">
            <SaveIndicator status="saving" />
            <SaveIndicator status="saved" timestamp="10:42 a. m." />
            <SaveIndicator status="error" onRetry={say("Lo intento otra vez")} />
            <SaveIndicator status="offline" />
          </View>
        ),
      },
      autosave: { note: "Escribe en el campo: pasa a «Guardando…» y, tras una pausa, a «Guardado» con la hora.", render: () => <Autosave /> },
      compact: { skip: "En la app siempre lleva su texto: el icono solo no dice qué pasó." },
    },
    estados: {
      idle: { skip: "En reposo no se pinta nada: no hay cambios que contar." },
      saving: { hug: true, render: () => <SaveIndicator status="saving" /> },
      saved: { hug: true, render: () => <SaveIndicator status="saved" timestamp="10:42 a. m." /> },
      error: { hug: true, note: "Con onRetry sale «Intentar de nuevo» al lado.", render: () => <Live<SaveStatus> start="error">{(value, setValue) => <SaveIndicator status={value} onRetry={() => setValue("saved")} />}</Live> },
      offline: { hug: true, render: () => <SaveIndicator status="offline" /> },
    },
  },
  "ai-insight-card": {
    tipos: {
      insight: { render: () => <AIInsightCard type="insight" title="Los sábados se llenan antes de las 11" description="El 70 % de las citas del sábado se reservan el jueves." /> },
      risk: { render: () => <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita." /> },
      recommendation: { render: () => <AIInsightCard type="recommendation" title="Abre una silla más el viernes por la tarde" description="Camilo tiene 6 huecos y la fila sin cita pasa de 40 minutos." /> },
      opportunity: { render: () => <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" description="Un paquete de 3 les ahorraría el viaje." /> },
    },
    casos: {
      category: { skip: "En la app el tipo ya dice de qué trata: la esquina es para la confianza." },
      full: {
        note: "En qué se basa y qué cambia van uno debajo del otro; actionLabel añade la fila que se toca.",
        render: () => (
          <AIInsightCard
            type="risk"
            confidence="high"
            title="18 clientes frecuentes se pasaron de su fecha"
            description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita."
            evidence="Ritmo de las últimas 6 visitas"
            impact="Unos $1.260.000 al mes"
            actionLabel="Preparar mensajes"
            onAction={say("Mensajes en borrador")}
          />
        ),
      },
    },
    estados: {
      low: { label: "Confianza baja", render: () => <AIInsightCard type="insight" confidence="low" title="Los martes podrían rendir más" description="Solo hay 3 semanas de datos." /> },
      medium: { label: "Confianza media", render: () => <AIInsightCard type="recommendation" confidence="medium" title="Sube el precio del arreglo de barba" description="La demanda creció 20 % en dos meses." /> },
      high: { label: "Confianza alta", render: () => <AIInsightCard type="risk" confidence="high" title="18 clientes frecuentes se pasaron de su fecha" description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita." /> },
      action: { note: "actionLabel pone la fila de la acción. Es lo único que se toca.", render: () => <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" actionLabel="Crear el paquete" onAction={say("Paquete en borrador")} /> },
    },
  },
  "ai-panel": {
    tipos: {
      basic: {
        render: () => (
          <AIPanel>
            <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" />
            <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" />
          </AIPanel>
        ),
      },
      actions: {
        note: "actions junto al título; si no cabe, baja a la línea siguiente.",
        render: () => (
          <AIPanel title="Lo que ve Clipper" actions={<AIButton size="xs" variant="subtle" onPress={say("Clipper busca de nuevo")}>Actualizar</AIButton>}>
            <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" />
            <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" />
          </AIPanel>
        ),
      },
      footer: {
        render: () => (
          <AIPanel description="Esta semana" footer={<Button size="sm" variant="ghost" onPress={say("Abre los 6 hallazgos")}>Ver los 6 hallazgos</Button>}>
            <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" />
            <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" />
          </AIPanel>
        ),
      },
    },
    casos: {
      refresh: { label: "Buscar de nuevo", note: "El botón de la cabecera pone el panel a cargar; al terminar vuelven las tarjetas.", render: () => <RefreshablePanel /> },
      empty: { note: "Con empty sale un estado vacío por defecto; emptyState lo reemplaza.", render: () => <AIPanel empty /> },
    },
    estados: {
      filled: {
        render: () => (
          <AIPanel title="Lo que ve Clipper">
            <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" />
            <AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" />
          </AIPanel>
        ),
      },
      loading: { note: "loading pone la silueta de las tarjetas en su sitio.", render: () => <AIPanel title="Lo que ve Clipper" loading /> },
      empty: { note: "empty enseña el estado vacío por defecto.", render: () => <AIPanel title="Lo que ve Clipper" empty /> },
      "custom-empty": { render: () => <AIPanel title="Lo que ve Clipper" empty emptyState={<EmptyState icon="calendar" title="Faltan citas para comparar" description="Con menos de 2 semanas de citas, Clipper todavía no ve patrones." />} /> },
    },
  },
  "chat-composer": {
    tipos: {
      full: { note: "Con la caja vacía, el botón abre la voz; con texto, envía.", render: () => <Live start="">{(value, setValue) => <ChatComposer placeholder="Pregúntale a Clipper" value={value} onChangeText={setValue} onSend={sendAndClear(setValue)} onVoice={say("Abre la voz de Clipper")} />}</Live> },
      compact: { skip: "La caja de la app ya es una sola fila que crece al escribir." },
      chips: { label: "Con sugerencias", note: "Para seguir la conversación, en una fila que se desliza. Al tocar una, se envía.", render: () => <Live start="">{(value, setValue) => <ChatComposer placeholder="Escribe una tarea o una pregunta" value={value} onChangeText={setValue} onSend={sendAndClear(setValue)} onVoice={say("Abre la voz de Clipper")} suggestions={["Huecos libres el sábado", "¿Quién no ha vuelto?"]} />}</Live> },
      context: { skip: "La caja de la app no lleva pastilla de contexto." },
      photos: { skip: "La caja de la app todavía no adjunta fotos." },
    },
    estados: {
      empty: { note: "Sin voz, Enviar está apagado hasta que hay texto.", render: () => <Live start="">{(value, setValue) => <ChatComposer placeholder="Pregúntale a Clipper" value={value} onChangeText={setValue} onSend={sendAndClear(setValue)} />}</Live> },
      filled: { render: () => <Live start="Huecos libres el sábado con Camilo">{(value, setValue) => <ChatComposer value={value} onChangeText={setValue} onSend={sendAndClear(setValue)} />}</Live> },
      disabled: { label: "Clipper contesta", note: "Puedes seguir escribiendo, pero el botón pasa a Detener y el borde de IA corre.", render: () => <Live start={{ text: "Huecos libres el sábado", busy: true }}>{(value, setValue) => <ChatComposer value={value.text} onChangeText={(text) => setValue({ ...value, text })} onSend={sendAndClear((text) => setValue({ text, busy: true }))} busy={value.busy} onStop={() => setValue({ ...value, busy: false })} />}</Live> },
    },
  },
  "chat-thread": {
    tipos: {
      user: { note: "A la derecha. Mantén pulsado para copiar, editar o leer en voz alta.", render: () => <SampleChat><ChatUserMessage message={QUESTION} onEdit={say("Corrige el mensaje")} /></SampleChat> },
      agent: { note: "Con el orbe, una tarjeta y las fuentes. Las sugerencias van sobre la caja de escribir.", render: () => <Live start={ANSWER}>{(message, setMessage) => <SampleChat><ChatAgentMessage message={message} isLast {...REPLY_HANDLERS} onFeedback={(feedback) => setMessage({ ...message, feedback })} /></SampleChat>}</Live> },
    },
    casos: {
      seeded: {
        full: true,
        note: "Un ranking, las fuentes a la vista y la fila de acciones. Mantén pulsada una pregunta para copiarla o corregirla.",
        render: () => (
          <SampleChat conversations={[TODAY]}>
            <View className="flex-1 bg-background">
              <TodayThread />
            </View>
          </SampleChat>
        ),
      },
    },
    estados: {
      pending: { note: "pending: el orbe gira y dice «Razonando…». Si tarda, cuenta los segundos.", render: () => <SampleChat><ChatAgentMessage message={PENDING} isLast {...REPLY_HANDLERS} /></SampleChat> },
      streaming: { note: "streaming: el texto aparece solo. Se detiene desde la caja de escribir.", render: () => <SampleChat><ChatAgentMessage message={STREAMING} isLast {...REPLY_HANDLERS} /></SampleChat> },
      done: { note: "done: la tarjeta, las fuentes y las acciones.", render: () => <Live start={ANSWER}>{(message, setMessage) => <SampleChat><ChatAgentMessage message={message} isLast {...REPLY_HANDLERS} onFeedback={(feedback) => setMessage({ ...message, feedback })} /></SampleChat>}</Live> },
      stopped: { render: () => <Live start={STOPPED}>{(message, setMessage) => <SampleChat><ChatAgentMessage message={message} isLast {...REPLY_HANDLERS} onRegenerate={() => setMessage(ANSWER)} onFeedback={(feedback) => setMessage({ ...message, feedback })} /></SampleChat>}</Live> },
      error: { note: "error: el aviso en lugar del texto, con «Intentar de nuevo».", render: () => <Live start={FAILED}>{(message, setMessage) => <SampleChat><ChatAgentMessage message={message} isLast {...REPLY_HANDLERS} onRegenerate={() => setMessage(ANSWER)} onFeedback={(feedback) => setMessage({ ...message, feedback })} /></SampleChat>}</Live> },
    },
  },
  "chat-question-card": {
    tipos: {
      simple: { note: "Las opciones y «Otro», dentro de una respuesta.", render: () => <Live<string | undefined> start={undefined}>{(value, setValue) => <ChatQuestionCard question={{ ...HOURS, answer: value }} active onAnswer={setValue} />}</Live> },
      titled: { render: () => <Live<string | undefined> start={undefined}>{(value, setValue) => <ChatQuestionCard question={{ ...BARBERS, answer: value }} active onAnswer={setValue} />}</Live> },
      multiple: { render: () => <Live<string | undefined> start={undefined}>{(value, setValue) => <ChatQuestionCard question={{ ...SERVICES, answer: value }} active onAnswer={setValue} />}</Live> },
      quantity: { note: "quantity: al marcar una, sale debajo su cantidad.", render: () => <Live<string | undefined> start={undefined}>{(value, setValue) => <ChatQuestionCard question={{ ...PRODUCTS, answer: value }} active onAnswer={setValue} />}</Live> },
    },
    casos: {
      rich: { label: "Lista con buscador", note: "La pregunta como título, el buscador y cada opción con su bandera. Escribe o toca una.", render: () => <CountryQuestion /> },
      multiple: { render: () => <ServicesQuestion /> },
      quantity: { note: "Marca un producto y ajusta cuántos. La respuesta llega como «Cera mate × 2 · Shampoo de barba».", render: () => <ProductsQuestion /> },
      simple: { note: "La forma corta: solo las opciones y «Otro».", render: () => <HoursQuestion /> },
    },
    estados: {
      active: { note: "La última pregunta: se responde tocando.", render: () => <Live<string | undefined> start={undefined}>{(value, setValue) => <ChatQuestionCard question={{ ...BARBERS, answer: value }} active onAnswer={setValue} />}</Live> },
      answered: { note: "answer: se pliega y deja lo elegido a la vista. Al tocarla, vuelven las opciones.", render: () => <Live start="Daniela">{(value, setValue) => <ChatQuestionCard question={{ ...BARBERS, answer: value }} active onAnswer={setValue} />}</Live> },
      inactive: { render: () => <ChatQuestionCard question={BARBERS} active={false} onAnswer={nothing} /> },
    },
  },
  "chat-action-card": {
    tipos: {
      plain: { render: () => <Live<ChatAction> start={MOVE}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
      warning: { render: () => <Live<ChatAction> start={{ ...MOVE, warnings: [CLASH] }}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
      readonly: { render: () => <ChatActionCard action={MOVE} /> },
    },
    casos: {
      move: { note: "Aplica para ver «Deshacer» y «Ver»; descarta para cerrarla. En el chat sale sola cuando la respuesta propone un cambio.", render: () => <MoveAppointment /> },
    },
    estados: {
      proposed: { render: () => <Live<ChatAction> start={MOVE}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
      applying: { note: "Aplicar espera y Descartar se retira.", render: () => <ChatActionCard action={{ ...MOVE, status: "applying" }} onApply={nothing} onDiscard={nothing} /> },
      applied: { render: () => <Live<ChatAction> start={{ ...MOVE, status: "applied", undo: {} }}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
      undone: { render: () => <Live<ChatAction> start={{ ...MOVE, status: "undone" }}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
      discarded: { render: () => <Live<ChatAction> start={{ ...MOVE, status: "discarded" }}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
      failed: { note: "error dice por qué; el botón pasa a «Intentar de nuevo».", render: () => <Live<ChatAction> start={{ ...MOVE, status: "failed", error: "Camilo ya no tiene ese hueco." }}>{(value, setValue) => <ChatActionCard action={value} {...actionHandlers(value, setValue)} />}</Live> },
    },
  },
  "chat-screen": {
    tipos: {
      cover: { full: true, render: () => <SampleChat><ChatScreen now={new Date(NOW)} onHistory={say("Abre tus conversaciones")} onVoice={say("Abre la voz de Clipper")} /></SampleChat> },
      conversation: { full: true, note: "El hilo, las sugerencias para seguir y la caja al pie.", render: () => <SampleChat conversations={[TODAY]}><ChatScreen now={new Date(NOW)} onHistory={say("Abre tus conversaciones")} onVoice={say("Abre la voz de Clipper")} /></SampleChat> },
      "no-history": { skip: "En la app el historial siempre es otra pantalla: se abre desde el menú de la cabecera." },
    },
    casos: {
      history: {
        full: true,
        note: "Otra pantalla, por días. Dice si hay una respuesta sin leer; desliza una fila para borrarla.",
        render: () => <SampleChat conversations={HISTORY}><ChatHistory now={NOW} onOpen={say("Abre la conversación")} /></SampleChat>,
      },
    },
    estados: {
      new: { full: true, render: () => <SampleChat><ChatScreen now={new Date(NOW)} onHistory={say("Abre tus conversaciones")} onVoice={say("Abre la voz de Clipper")} /></SampleChat> },
      thread: { full: true, render: () => <SampleChat conversations={[TODAY]}><ChatScreen now={new Date(NOW)} onHistory={say("Abre tus conversaciones")} onVoice={say("Abre la voz de Clipper")} /></SampleChat> },
    },
  },
  "chat-voice-mode": {
    tipos: {
      immersive: { skip: "En la app hay una sola apariencia: la que sigue el tema." },
      page: { full: true, label: "Pantalla completa", note: "Sigue el tema, con las ondas en el centro. Tócalas para pausar.", render: () => <SampleChat voice={HEARING}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
    },
    casos: {
      immersive: { skip: "En la app hay una sola apariencia: la que sigue el tema." },
      page: { full: true, label: "Sin permiso para el micrófono", note: "Dice qué falta y siempre deja escribir.", render: () => <SampleChat voice={DENIED}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
    },
    estados: {
      idle: { full: true, note: "El micrófono apagado y las ondas casi planas. Aquí, porque otra app lo usó.", render: () => <SampleChat voice={PAUSED}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
      listening: { full: true, note: "Las ondas se levantan con cada palabra. Con una pausa, Clipper contesta.", render: () => <SampleChat voice={HEARING}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
      thinking: { full: true, note: "Tras la pausa, las ondas van bajas y rápidas mientras prepara la respuesta.", render: () => <SampleChat voice={HEARD} backend={NEVER}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
      speaking: { full: true, note: "Lee la respuesta en voz alta y la deja escrita. Toca el micrófono para interrumpir.", render: () => <SampleChat voice={HEARD} backend={INSTANT}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
    },
  },
});
