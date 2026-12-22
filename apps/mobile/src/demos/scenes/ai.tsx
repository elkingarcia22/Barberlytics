import * as React from "react";
import { View } from "react-native";

import { createDemoBackend } from "@/lib/chat/demoBackend";
import { createChatStore } from "@/lib/chat/store";
import type { ChatAction, ChatMessage, ChatQuestion, Conversation } from "@/lib/chat/types";
import type { RecognizerOptions, VoiceEngine } from "@/lib/chat/voiceTypes";
import { AiAnalyzingState, AIButton, AiGeneratedBadge, AIInsightCard, AIPanel, AiSparkGlyph, ClipperOrb } from "~/vaho/ai";
import { ChatActionCard, ChatComposer, ChatHistory, ChatProvider, ChatQuestionCard, ChatScreen, ChatThread, ChatVoiceMode, type ChatIdea } from "~/vaho/chat";
import { ChatAgentMessage } from "~/vaho/chat/ChatAgentMessage";
import { ChatUserMessage } from "~/vaho/chat/ChatUserMessage";
import { Card, Chip, Tag } from "~/vaho/data-display";
import { EmptyState, SaveIndicator, toast, type SaveStatus } from "~/vaho/feedback";
import { FilterChips } from "~/vaho/filters";
import { Input, Textarea } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

const nothing = () => undefined;
const say = (text: string) => () => void toast.success(text);
/** Una hora fija: las muestras no cambian con el reloj. */
const NOW = new Date(2026, 11, 16, 10, 20).getTime();
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

// Chip

const SEGMENTS = [
  { id: "frequent", label: "Frecuentes", count: 64 },
  { id: "risk", label: "En riesgo", count: 18 },
  { id: "new", label: "Nuevos", count: 9 },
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
      <AIInsightCard type="risk" confidence="medium" title="29 clientes no vuelven hace 45 días" />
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

const HOURS: ChatQuestion = { options: ["3:00 p. m.", "4:30 p. m.", "5:15 p. m."], otherPlaceholder: "Escribe otra hora" };
const BARBERS: ChatQuestion = {
  title: "¿Con quién quieres la cita?",
  options: ["Mateo Vargas", "Emilio Rojas", "Andrés Gómez"],
  details: {
    "Mateo Vargas": { description: "Libre a las 3:00 p. m.", image: null },
    "Emilio Rojas": { description: "Libre a las 4:30 p. m.", image: null },
    "Andrés Gómez": { description: "Libre a las 5:15 p. m.", image: null },
  },
};
const SERVICES: ChatQuestion = {
  title: "¿Qué te vas a hacer?",
  hint: "Puedes elegir varios.",
  options: ["Corte clásico", "Arreglo de barba", "Perfilado de cejas"],
  details: { "Corte clásico": { description: "30 min · $ 30.000" }, "Arreglo de barba": { description: "20 min · $ 20.000" }, "Perfilado de cejas": { description: "10 min · $ 12.000" } },
  multiple: { confirmLabel: "Continuar" },
};
const PRODUCTS: ChatQuestion = {
  title: "¿Qué productos agrego?",
  options: ["Cera mate", "Aceite para barba", "Champú de menta"],
  details: { "Cera mate": { description: "$ 35.000" }, "Aceite para barba": { description: "$ 42.000" }, "Champú de menta": { description: "$ 38.000" } },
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

const MOVE: ChatAction = {
  id: "mover",
  kind: "moveAppointment",
  title: "Mover la cita de Carlos Pérez",
  rows: [
    { label: "Hora", before: "4:00 p. m.", after: "5:00 p. m." },
    { label: "Barbero", after: "Mateo Vargas" },
  ],
  payload: {},
  status: "proposed",
  href: "/agenda",
};
const CLASH = "Choca con la cita de Julián Torres, a las 5:30 p. m.";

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
const QUESTION = message("1", "user", "¿Quién no vino esta semana?");
const ANSWER = message("2", "agent", "**4 clientes no vinieron**: $ 140.000 en citas que no se cobraron. 3 de las 4 no estaban confirmadas.", {
  card: {
    kind: "metrics",
    items: [
      { label: "No vinieron", value: "4", delta: "+1 frente a la semana pasada", tone: "negative" },
      { label: "Sin confirmar", value: "3 de 4" },
    ],
  },
  sources: [{ label: "Agenda · esta semana", detail: "Calendario › Citas" }],
  followups: ["Ver quiénes fueron", "Recordar un día antes"],
});
/** Sin hora de inicio: el contador de segundos no arranca y la muestra se queda quieta. */
const PENDING = message("3", "agent", "", { status: "pending", createdAt: Number.MAX_SAFE_INTEGER });
const STREAMING = message("4", "agent", "4 clientes no vinieron esta semana. 3 de las 4 citas no estaban confirmadas.", { status: "streaming" });
const STOPPED = message("5", "agent", "4 clientes no vinieron esta semana. 3 de las", { status: "stopped" });
const FAILED = message("6", "agent", "", { status: "error" });
const BY_BARBER = message("8", "agent", "El sábado quedan **7 huecos**. El que más tiene es Andrés:", {
  card: {
    kind: "bars",
    title: "Huecos del sábado",
    rows: [
      { label: "Andrés Gómez", value: 4, display: "4" },
      { label: "Emilio Rojas", value: 2, display: "2" },
      { label: "Mateo Vargas", value: 1, display: "1" },
    ],
  },
  sources: [{ label: "Agenda · sábado 19", detail: "Calendario › Día" }],
  followups: ["Avisar a quien espera", "Ver los de Andrés"],
});
const MESSAGES: readonly ChatMessage[] = [QUESTION, ANSWER, message("7", "user", "¿Y qué huecos quedan el sábado?"), BY_BARBER];

const conversation = (id: string, title: string, updatedAt: number, messages: readonly ChatMessage[], unread = false): Conversation => ({ id, title, createdAt: updatedAt, updatedAt, messages, unread });
const TODAY = conversation("hoy", "¿Quién no vino esta semana?", NOW, MESSAGES);
const HISTORY: readonly Conversation[] = [
  TODAY,
  conversation("hoy-2", "Mensaje para quien no vuelve", NOW - HOUR_MS, [QUESTION, PENDING]),
  conversation("ayer", "Huecos del sábado", NOW - DAY_MS, MESSAGES, true),
  conversation("semana", "Citas sin confirmar", NOW - 4 * DAY_MS, MESSAGES),
  conversation("antes", "Ventas de noviembre", NOW - 15 * DAY_MS, MESSAGES),
];

const IDEAS: readonly ChatIdea[] = [
  { prompt: "¿Quién no vino esta semana?", detail: "Con lo que se dejó de cobrar" },
  { prompt: "¿Qué huecos quedan el sábado?", detail: "Por barbero y por hora" },
  { prompt: "Prepara un mensaje para quien no vuelve", detail: "Lo revisas antes de enviarlo" },
];

/** Un teléfono de mentira: la voz se ve sin micrófono. Cada muestra decide qué oye al abrir. */
const pretendVoice = (onStart: (options: RecognizerOptions) => void): VoiceEngine => ({
  canListen: () => true,
  createRecognizer: (options) => ({ start: () => onStart(options), stop: nothing }),
  speak: () => nothing,
});
const LISTENING = pretendVoice(nothing);
const PAUSED = pretendVoice(({ onError }) => onError?.("interrupted"));
const DENIED = pretendVoice(({ onError }) => onError?.("denied"));
const HEARD = pretendVoice(({ onTranscript }) => onTranscript("¿Quién no vino esta semana?", ""));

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
    <ChatProvider store={store} backend={backend} userName="Camilo" ideas={IDEAS} voice={voice} onNavigate={say("Abre la agenda")}>
      {children}
    </ChatProvider>
  );
}

const REPLY_HANDLERS = { onFinish: nothing, onShown: nothing, onRegenerate: nothing, onAnswer: nothing, onFeedback: nothing };

export const AI_SCENES = defineScenes({
  chip: {
    tipos: {
      default: { hug: true, render: () => <Chip icon={<ThemaIcon name="users" size="xs" tone="muted" />}>Barbero: Mateo</Chip> },
      primary: { hug: true, label: "Elegido", note: "Un filtro puesto: el chip se rellena.", render: () => <Chip selected>Frecuentes</Chip> },
      ai: { hug: true, label: "De Clipper", note: "Lo que propone Clipper lleva su orbe delante, sin degradado en el texto.", render: () => <Chip icon={<ClipperOrb size={16} />}>Sugerido por Clipper</Chip> },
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
      rest: { hug: true, note: "Se puede elegir.", render: () => <Chip>Frecuentes</Chip> },
      selected: { hug: true, note: "Se rellena, vibra al tocarlo y el lector dice que está elegido.", render: () => <Chip selected>Frecuentes</Chip> },
      removable: { note: "Con FilterChips, el chip entero es el botón: «Quitar Frecuentes».", render: () => <FilterChips filters={[{ id: "frequent", label: "Frecuentes", onRemove: nothing }]} /> },
      disabled: { skip: "En la app el chip no se deshabilita: el filtro que no aplica no se enseña." },
    },
  },
  "ai-button": {
    tipos: {
      primary: { hug: true, render: () => <AIButton>Resumir con Clipper</AIButton> },
      secondary: { hug: true, note: "El filo con el degradado, quieto, y el orbe delante.", render: () => <AIButton variant="secondary">Sugerir horario</AIButton> },
      outline: { hug: true, render: () => <AIButton variant="outline">Redactar mensaje</AIButton> },
      subtle: { hug: true, render: () => <AIButton variant="subtle" size="sm">Explicar</AIButton> },
    },
    casos: {
      "generate-flow": { note: "Al pulsar se bloquea, muestra el giro y dice «Generando…». Al terminar vuelve a su texto.", render: () => <GenerateFlow /> },
      icons: {
        hug: true,
        note: "leftIcon va delante y ocupa el lugar del orbe; rightIcon añade uno al final.",
        render: () => (
          <View className="gap-3">
            <AIButton leftIcon="analytics">Analizar resultados</AIButton>
            <AIButton variant="outline" rightIcon="arrowRight">Continuar</AIButton>
          </View>
        ),
      },
    },
    estados: {
      rest: { hug: true, render: () => <AIButton>Resumir con Clipper</AIButton> },
      loading: { hug: true, note: "loading lo bloquea y cambia el texto por «Generando…», con el giro.", render: () => <AIButton loading>Resumir con Clipper</AIButton> },
      "outline-loading": { hug: true, note: "El giro ocupa el lugar del orbe mientras espera.", render: () => <AIButton variant="outline" loading>Redactar mensaje</AIButton> },
      disabled: { hug: true, render: () => <AIButton disabled>Resumir con Clipper</AIButton> },
    },
  },
  "ai-analyzing-state": {
    tipos: {
      panel: { note: "Cuando la espera ocupa la pantalla o la hoja.", render: () => <AiAnalyzingState title="Midiendo el ritmo" progress={55} detail="Clientes" /> },
      inline: { note: "Una tarjeta que se rehace: el orbe y el titular.", render: () => <AiAnalyzingState variant="inline" title="Rehaciendo el resumen" /> },
    },
    casos: {
      sequence: { note: "El titular cambia con el avance y entra con un fundido: el trabajo se lee como pasos.", render: () => <AnalyzingSteps /> },
      indeterminate: { note: "Sin progress no hay barra: el orbe y el titular bastan para una espera corta.", render: () => <AiAnalyzingState title="Generando recomendaciones" caption="Suele tardar unos segundos." /> },
      inline: { label: "En línea", render: () => <AiAnalyzingState variant="inline" title="Reescribiendo la pregunta" /> },
    },
    estados: {
      indeterminate: { render: () => <AiAnalyzingState title="Buscando a quién no volvió" /> },
      progress: { render: () => <AiAnalyzingState title="Buscando a quién no volvió" progress={40} detail="Paso 2 de 4" /> },
      almost: { render: () => <AiAnalyzingState title="Armando los grupos" progress={95} detail="Paso 4 de 4" /> },
      inline: { render: () => <AiAnalyzingState variant="inline" title="Rehaciendo el mensaje" /> },
    },
  },
  "ai-generated-badge": {
    tipos: {
      label: {
        hug: true,
        note: "Junto al rótulo, no junto al título. Al tocarlo dice de dónde sale.",
        render: () => (
          <View className="flex-row items-center gap-2">
            <Text size="sm" weight="medium" tone="secondary">Mensaje 1</Text>
            <AiGeneratedBadge />
          </View>
        ),
      },
      field: {
        render: () => (
          <View className="gap-2">
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium">Nota</Text>
              <AiGeneratedBadge />
            </View>
            <Textarea defaultValue="Prefiere tijera a los lados y barba corta." accessibilityLabel="Nota" />
          </View>
        ),
      },
      list: {
        render: () => (
          <Card>
            <View className="flex-row items-center gap-2">
              <Text className="shrink">Hace rato no te vemos por la silla</Text>
              <AiGeneratedBadge />
            </View>
            <Text>Tu corte de siempre, este sábado</Text>
          </Card>
        ),
      },
    },
    casos: {
      message: {
        render: () => (
          <View className="gap-2">
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium" tone="secondary">Mensaje para Andrés</Text>
              <AiGeneratedBadge />
            </View>
            <Textarea defaultValue="Hola, Andrés. Hace rato no te vemos por la silla. Esta semana hay huecos con Mateo." accessibilityLabel="Mensaje para Andrés" />
          </View>
        ),
      },
      summary: {
        render: () => (
          <Card>
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium" tone="secondary">Resumen</Text>
              <AiGeneratedBadge note="Lo escribió Clipper con sus últimas 5 visitas." />
            </View>
            <Text>Viene cada tres semanas con Mateo. Pide corte y barba, y casi siempre reserva para el sábado.</Text>
          </Card>
        ),
      },
    },
  },
  "ai-spark-glyph": {
    tipos: {
      panel: { hug: true, note: "A 42 puntos, con halo y anillo: el centro de una espera grande.", render: () => <View className="p-4"><AiSparkGlyph size={42} /></View> },
      inline: { hug: true, note: "A 18 puntos y sin halo, junto a un texto.", render: () => <AiSparkGlyph size={18} /> },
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
      error: { hug: true, note: "Con onRetry sale «Intentar de nuevo» al lado.", render: () => <SaveIndicator status="error" onRetry={nothing} /> },
      offline: { hug: true, render: () => <SaveIndicator status="offline" /> },
    },
  },
  "ai-insight-card": {
    tipos: {
      insight: { render: () => <AIInsightCard type="insight" title="Mateo tiene la clientela más fiel" description="8 de cada 10 clientes suyos volvieron en un mes." /> },
      risk: { render: () => <AIInsightCard type="risk" title="29 clientes no vuelven hace 45 días" description="Venían cada tres semanas y ya se saltaron dos visitas." /> },
      recommendation: { render: () => <AIInsightCard type="recommendation" title="Ofrece corte con barba los sábados" description="Es lo que más piden ese día." /> },
      opportunity: { render: () => <AIInsightCard type="opportunity" title="El martes en la tarde sobra una silla" description="Andrés tiene 4 horas libres cada martes desde hace un mes." /> },
    },
    casos: {
      full: {
        note: "En qué se basa y qué cambia van uno debajo del otro; actionLabel añade la fila que se toca.",
        render: () => (
          <AIInsightCard
            type="risk"
            confidence="high"
            title="29 clientes no vuelven hace 45 días"
            description="Venían cada tres semanas y ya se saltaron dos visitas."
            evidence="Citas de septiembre a diciembre"
            impact="$ 1.015.000 al mes que dejan de entrar"
            actionLabel="Preparar un mensaje"
            onAction={say("Mensaje en borrador")}
          />
        ),
      },
    },
    estados: {
      low: { label: "Confianza baja", render: () => <AIInsightCard type="recommendation" confidence="low" title="Prueba a abrir los domingos" description="Solo hay 6 pedidos en la lista de espera." /> },
      medium: { label: "Confianza media", render: () => <AIInsightCard type="opportunity" confidence="medium" title="El martes en la tarde sobra una silla" /> },
      high: { label: "Confianza alta", render: () => <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" /> },
      action: { note: "actionLabel pone la fila de la acción. Es lo único que se toca.", render: () => <AIInsightCard type="risk" title="29 clientes no vuelven hace 45 días" actionLabel="Preparar un mensaje" onAction={nothing} /> },
    },
  },
  "ai-panel": {
    tipos: {
      basic: {
        render: () => (
          <AIPanel>
            <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" />
            <AIInsightCard type="opportunity" title="El martes en la tarde sobra una silla" />
          </AIPanel>
        ),
      },
      actions: {
        note: "actions junto al título; si no cabe, baja a la línea siguiente.",
        render: () => (
          <AIPanel actions={<AIButton size="xs" variant="subtle">Actualizar</AIButton>}>
            <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" />
          </AIPanel>
        ),
      },
      footer: {
        render: () => (
          <AIPanel footer={<Button size="sm" variant="ghost">Ver los 6 hallazgos</Button>}>
            <AIInsightCard type="opportunity" title="El martes en la tarde sobra una silla" />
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
          <AIPanel description="Con las citas de las últimas 4 semanas">
            <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" />
            <AIInsightCard type="insight" title="Mateo tiene la clientela más fiel" />
          </AIPanel>
        ),
      },
      loading: { note: "loading pone la silueta de las tarjetas en su sitio.", render: () => <AIPanel description="Con las citas de las últimas 4 semanas" loading /> },
      empty: { note: "empty enseña el estado vacío por defecto.", render: () => <AIPanel empty /> },
      "custom-empty": { render: () => <AIPanel empty emptyState={<EmptyState icon="calendar" title="Faltan citas para comparar" description="Con dos semanas de agenda, Clipper empieza a buscar." />} /> },
    },
  },
  "chat-composer": {
    tipos: {
      full: { note: "Con la caja vacía, el botón abre la voz; con texto, envía.", render: () => <ChatComposer value="" onChangeText={nothing} onSend={nothing} onVoice={nothing} /> },
      compact: { skip: "La caja de la app ya es una sola fila que crece al escribir." },
      chips: { label: "Con sugerencias", note: "Para seguir la conversación, en una fila que se desliza. Al tocar una, se envía.", render: () => <ChatComposer value="" onChangeText={nothing} onSend={nothing} onVoice={nothing} suggestions={["Huecos libres el sábado", "Quién no vino", "Citas sin confirmar"]} /> },
      context: { skip: "La caja de la app no lleva pastilla de contexto." },
      photos: { skip: "La caja de la app todavía no adjunta fotos." },
    },
    estados: {
      empty: { note: "Sin voz, Enviar está apagado hasta que hay texto.", render: () => <ChatComposer value="" onChangeText={nothing} onSend={nothing} /> },
      filled: { render: () => <ChatComposer value="¿Qué huecos quedan el sábado?" onChangeText={nothing} onSend={nothing} /> },
      disabled: { label: "Clipper contesta", note: "Puedes seguir escribiendo, pero el botón pasa a Detener y el borde de IA corre.", render: () => <ChatComposer value="" onChangeText={nothing} onSend={nothing} busy onStop={nothing} /> },
    },
  },
  "chat-thread": {
    tipos: {
      user: { note: "A la derecha. Mantén pulsado para copiar, editar o leer en voz alta.", render: () => <SampleChat><ChatUserMessage message={QUESTION} onEdit={nothing} /></SampleChat> },
      agent: { note: "Con el orbe, una tarjeta y las fuentes. Las sugerencias van sobre la caja de escribir.", render: () => <SampleChat><ChatAgentMessage message={ANSWER} isLast {...REPLY_HANDLERS} /></SampleChat> },
    },
    casos: {
      seeded: {
        full: true,
        note: "Cifras, un ranking, las fuentes a la vista y la fila de acciones. Mantén pulsada una pregunta para copiarla o corregirla.",
        render: () => (
          <SampleChat conversations={[TODAY]}>
            <View className="flex-1 bg-background">
              <ChatThread conversation={TODAY} onEdit={say("Corrige el mensaje")} />
            </View>
          </SampleChat>
        ),
      },
    },
    estados: {
      pending: { note: "pending: el orbe gira y dice «Razonando…». Si tarda, cuenta los segundos.", render: () => <SampleChat><ChatAgentMessage message={PENDING} isLast {...REPLY_HANDLERS} /></SampleChat> },
      streaming: { note: "streaming: el texto aparece solo. Se detiene desde la caja de escribir.", render: () => <SampleChat><ChatAgentMessage message={STREAMING} isLast {...REPLY_HANDLERS} /></SampleChat> },
      done: { note: "done: la tarjeta, las fuentes y las acciones.", render: () => <SampleChat><ChatAgentMessage message={ANSWER} isLast {...REPLY_HANDLERS} /></SampleChat> },
      stopped: { render: () => <SampleChat><ChatAgentMessage message={STOPPED} isLast {...REPLY_HANDLERS} /></SampleChat> },
      error: { note: "error: el aviso en lugar del texto, con «Intentar de nuevo».", render: () => <SampleChat><ChatAgentMessage message={FAILED} isLast {...REPLY_HANDLERS} /></SampleChat> },
    },
  },
  "chat-question-card": {
    tipos: {
      simple: { note: "Las opciones y «Otro», dentro de una respuesta.", render: () => <ChatQuestionCard question={HOURS} active onAnswer={nothing} /> },
      titled: { render: () => <ChatQuestionCard question={BARBERS} active onAnswer={nothing} /> },
      multiple: { render: () => <ChatQuestionCard question={SERVICES} active onAnswer={nothing} /> },
      quantity: { note: "quantity: al marcar una, sale debajo su cantidad.", render: () => <ChatQuestionCard question={PRODUCTS} active onAnswer={nothing} /> },
    },
    casos: {
      rich: { label: "Lista con buscador", note: "La pregunta como título, el buscador y cada opción con su bandera. Escribe o toca una.", render: () => <CountryQuestion /> },
      multiple: { render: () => <ServicesQuestion /> },
      quantity: { note: "Marca un producto y ajusta cuántos. La respuesta llega como «Cera mate × 2 · Champú de menta».", render: () => <ProductsQuestion /> },
      simple: { note: "La forma corta: solo las opciones y «Otro».", render: () => <HoursQuestion /> },
    },
    estados: {
      active: { note: "La última pregunta: se responde tocando.", render: () => <ChatQuestionCard question={BARBERS} active onAnswer={nothing} /> },
      answered: { note: "answer: se pliega y deja lo elegido a la vista. Al tocarla, vuelven las opciones.", render: () => <ChatQuestionCard question={{ ...BARBERS, answer: "Mateo Vargas" }} active onAnswer={nothing} /> },
      inactive: { render: () => <ChatQuestionCard question={BARBERS} active={false} onAnswer={nothing} /> },
    },
  },
  "chat-action-card": {
    tipos: {
      plain: { render: () => <ChatActionCard action={MOVE} onApply={nothing} onDiscard={nothing} /> },
      warning: { render: () => <ChatActionCard action={{ ...MOVE, warnings: [CLASH] }} onApply={nothing} onDiscard={nothing} /> },
      readonly: { render: () => <ChatActionCard action={MOVE} /> },
    },
    casos: {
      move: { note: "Aplica para ver «Deshacer» y «Ver»; descarta para cerrarla. En el chat sale sola cuando la respuesta propone un cambio.", render: () => <MoveAppointment /> },
    },
    estados: {
      proposed: { render: () => <ChatActionCard action={MOVE} onApply={nothing} onDiscard={nothing} /> },
      applying: { note: "Aplicar espera y Descartar se retira.", render: () => <ChatActionCard action={{ ...MOVE, status: "applying" }} onApply={nothing} onDiscard={nothing} /> },
      applied: { render: () => <ChatActionCard action={{ ...MOVE, status: "applied", undo: {} }} onApply={nothing} onUndo={nothing} onNavigate={nothing} /> },
      undone: { render: () => <ChatActionCard action={{ ...MOVE, status: "undone" }} onApply={nothing} onUndo={nothing} /> },
      discarded: { render: () => <ChatActionCard action={{ ...MOVE, status: "discarded" }} onApply={nothing} onDiscard={nothing} /> },
      failed: { note: "error dice por qué; el botón pasa a «Intentar de nuevo».", render: () => <ChatActionCard action={{ ...MOVE, status: "failed", error: "Mateo ya tiene una cita a esa hora." }} onApply={nothing} onDiscard={nothing} /> },
    },
  },
  "chat-screen": {
    tipos: {
      cover: { full: true, render: () => <SampleChat><ChatScreen now={new Date(NOW)} /></SampleChat> },
      conversation: { full: true, note: "El hilo, las sugerencias para seguir y la caja al pie.", render: () => <SampleChat conversations={[TODAY]}><ChatScreen now={new Date(NOW)} /></SampleChat> },
      "no-history": { skip: "En la app el historial siempre es otra pantalla: se abre desde el menú de la cabecera." },
    },
    casos: {
      history: {
        full: true,
        note: "Otra pantalla, por días. Dice si hay una respuesta sin leer o en camino; desliza una fila para borrarla.",
        render: () => <SampleChat conversations={HISTORY}><ChatHistory now={NOW} onOpen={say("Abre la conversación")} /></SampleChat>,
      },
    },
    estados: {
      new: { full: true, render: () => <SampleChat><ChatScreen now={new Date(NOW)} /></SampleChat> },
      thread: { full: true, render: () => <SampleChat conversations={[TODAY]}><ChatScreen now={new Date(NOW)} /></SampleChat> },
    },
  },
  "chat-voice-mode": {
    tipos: {
      immersive: { skip: "En la app hay una sola apariencia: la que sigue el tema." },
      page: { full: true, label: "Pantalla completa", note: "Sigue el tema, con el orbe en el centro.", render: () => <SampleChat><ChatVoiceMode onClose={nothing} onWrite={nothing} /></SampleChat> },
    },
    casos: {
      immersive: { skip: "En la app hay una sola apariencia: la que sigue el tema." },
      page: { full: true, label: "Sin permiso para el micrófono", note: "Dice qué falta y siempre deja escribir.", render: () => <SampleChat voice={DENIED}><ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={say("Abre la caja de escribir")} /></SampleChat> },
    },
    estados: {
      idle: { full: true, note: "El micrófono apagado y el orbe quieto. Aquí, porque otra app lo usó.", render: () => <SampleChat voice={PAUSED}><ChatVoiceMode onClose={nothing} onWrite={nothing} /></SampleChat> },
      listening: { full: true, note: "El orbe gira rápido y late. Con una pausa, Clipper contesta.", render: () => <SampleChat><ChatVoiceMode onClose={nothing} onWrite={nothing} /></SampleChat> },
      thinking: { full: true, note: "Tras la pausa, el halo se aviva mientras prepara la respuesta.", render: () => <SampleChat voice={HEARD} backend={NEVER}><ChatVoiceMode onClose={nothing} onWrite={nothing} /></SampleChat> },
      speaking: { full: true, note: "Lee la respuesta en voz alta y la deja escrita. Toca el micrófono para interrumpir.", render: () => <SampleChat voice={HEARD} backend={INSTANT}><ChatVoiceMode onClose={nothing} onWrite={nothing} /></SampleChat> },
    },
  },
});
