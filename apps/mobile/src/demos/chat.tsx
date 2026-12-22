import * as React from "react";
import { View } from "react-native";

import { createDemoBackend } from "@/lib/chat/demoBackend";
import { createChatStore, type ChatStore } from "@/lib/chat/store";
import type { ChatAction, ChatMessage } from "@/lib/chat/types";
import type { RecognizerOptions, VoiceEngine } from "@/lib/chat/voiceTypes";
import { AiAnalyzingState, AIButton, AiGeneratedBadge, AIInsightCard, AIPanel, AiSparkGlyph, ClipperOrb } from "~/vaho/ai";
import { ChatActionCard, ChatComposer, ChatProvider, ChatQuestionCard, ChatScreen, ChatThread, ChatVoiceMode, type ChatIdea } from "~/vaho/chat";
import { Badge } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { Textarea } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import type { DemoEntry } from "./forms";

/** Las demos del chat y la IA (ola H). Se suman a DEMOS en `index.tsx`. */
const say = (text: string) => () => void toast.success(text);
/** Una hora fija: las capturas no cambian con el reloj. */
const NOW = new Date(2026, 11, 16, 10, 20).getTime();

function OrbDemo() {
  return (
    <View className="gap-8">
      <View className="items-center gap-10 py-8">
        <ClipperOrb size={128} live />
        <View className="flex-row gap-12">
          <ClipperOrb size={72} state="listening" live />
          <ClipperOrb size={72} state="thinking" live />
        </View>
      </View>
      <View className="flex-row items-center gap-4">
        {[16, 20, 24, 32, 44].map((size) => (
          <ClipperOrb key={size} size={size} />
        ))}
      </View>
      <Text variant="muted">En reposo, escuchando y pensando. Los pequeños, junto a un texto, van quietos.</Text>
    </View>
  );
}

function SparkDemo() {
  return (
    <View className="gap-8">
      <View className="items-center py-8">
        <AiSparkGlyph size={42} />
      </View>
      <View className="flex-row items-center gap-2.5">
        <AiSparkGlyph size={18} scaled />
        <Text size="sm">Rehaciendo el mensaje</Text>
      </View>
    </View>
  );
}

const STEPS = ["Leyendo las citas de noviembre", "Buscando a quién no volvió", "Armando los grupos"] as const;

function AnalyzingDemo() {
  const [step, setStep] = React.useState(0);
  return (
    <View className="gap-6">
      <AiAnalyzingState title={STEPS[step]} detail={`Paso ${step + 1} de ${STEPS.length}`} progress={(step + 1) * 30} caption="Puedes seguir en otra pantalla: te aviso cuando termine." />
      <AiAnalyzingState variant="inline" title="Rehaciendo el mensaje" />
      <Button variant="outline" onPress={() => setStep((current) => (current + 1) % STEPS.length)}>
        Siguiente paso
      </Button>
    </View>
  );
}

function BadgeDemo() {
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Text size="sm" weight="medium" tone="secondary">
          Mensaje para quien no vuelve
        </Text>
        <AiGeneratedBadge />
      </View>
      <Textarea defaultValue="Hola, Andrés. Hace rato no te vemos por la silla. Esta semana hay huecos con Mateo." accessibilityLabel="Mensaje para quien no vuelve" />
    </View>
  );
}

function InsightDemo() {
  return (
    <View className="gap-4">
      <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" description="Venían cada tres semanas y ya se saltaron dos visitas." evidence="Citas de septiembre a diciembre" impact="$ 1.015.000 al mes que dejan de entrar" actionLabel="Preparar un mensaje" onAction={say("Mensaje en borrador")} />
      <AIInsightCard type="opportunity" confidence="medium" title="El martes en la tarde sobra una silla" description="Andrés tiene 4 horas libres cada martes desde hace un mes." actionLabel="Ver la agenda" onAction={say("Abre la agenda")} />
      <AIInsightCard type="recommendation" confidence="low" title="Prueba el corte con barba los sábados" />
      <AIInsightCard title="Mateo tiene la clientela más fiel" description="8 de cada 10 clientes suyos volvieron en un mes." />
    </View>
  );
}

function PanelDemo() {
  const [state, setState] = React.useState<"ready" | "loading" | "error" | "empty">("ready");
  const refresh = () => {
    setState("loading");
    setTimeout(() => setState("ready"), 1200);
  };
  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap gap-2">
        <Button size="sm" variant="outline" onPress={() => setState("loading")}>
          Cargando
        </Button>
        <Button size="sm" variant="outline" onPress={() => setState("error")}>
          Con error
        </Button>
        <Button size="sm" variant="outline" onPress={() => setState("empty")}>
          Vacío
        </Button>
      </View>
      <AIPanel description="Con las citas de las últimas 4 semanas" loading={state === "loading"} empty={state === "empty"} error={state === "error" ? "No pude leer las citas" : undefined} onRetry={refresh} footer={<AIButton variant="subtle" size="sm" onPress={refresh}>Buscar de nuevo</AIButton>}>
        <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" actionLabel="Preparar un mensaje" onAction={say("Mensaje en borrador")} />
        <AIInsightCard type="opportunity" confidence="medium" title="El martes en la tarde sobra una silla" />
      </AIPanel>
    </View>
  );
}

const MOVE: ChatAction = {
  id: "mover",
  kind: "moveAppointment",
  title: "Mover la cita de Carlos Pérez",
  rows: [
    { label: "Hora", before: "4:00 p. m.", after: "5:00 p. m." },
    { label: "Barbero", after: "Mateo Vargas" },
  ],
  warnings: ["Queda pegada a la cita de Andrés Ruiz, a las 5:45 p. m."],
  payload: {},
  status: "proposed",
  href: "/agenda",
};

function ActionDemo() {
  const [action, setAction] = React.useState(MOVE);
  const run = (busy: ChatAction["status"], next: Partial<ChatAction>) => () => {
    setAction((current) => ({ ...current, status: busy, error: undefined }));
    setTimeout(() => setAction((current) => ({ ...current, ...next })), 600);
  };
  return (
    <View className="gap-4">
      <ChatActionCard action={action} onApply={run("applying", { status: "applied", undo: {} })} onUndo={run("undoing", { status: "undone" })} onDiscard={() => setAction({ ...action, status: "discarded" })} onNavigate={say("Abre la agenda")} />
      <ChatActionCard action={{ ...MOVE, id: "falla", title: "Bloquear el lunes festivo", rows: [{ label: "Día", after: "Lunes 21 de diciembre" }], warnings: undefined, status: "failed", error: "Ya hay 2 citas ese día. Muévelas primero." }} onApply={say("Lo intento otra vez")} onDiscard={say("Descartado")} />
      {action.status === "proposed" ? null : (
        <Button size="sm" variant="ghost" onPress={() => setAction(MOVE)}>
          Empezar otra vez
        </Button>
      )}
    </View>
  );
}

function QuestionDemo() {
  const [answer, setAnswer] = React.useState<string>();
  const [products, setProducts] = React.useState<string>();
  return (
    <View className="gap-4">
      <ChatQuestionCard
        active
        onAnswer={setAnswer}
        question={{
          title: "¿Con quién quiere ir?",
          hint: "Estos barberos atienden hoy en Centro.",
          options: ["Mateo Vargas", "Daniela Osorio", "Andrés Gómez"],
          details: { "Mateo Vargas": { description: "Libre a las 3:00 p. m.", image: null }, "Daniela Osorio": { description: "Libre a las 4:30 p. m.", image: null }, "Andrés Gómez": { description: "Libre a las 5:15 p. m.", image: null } },
          otherPlaceholder: "Escribe otro nombre",
          answer,
        }}
      />
      <ChatQuestionCard
        active
        onAnswer={setProducts}
        question={{ title: "¿Qué se lleva?", options: ["Cera mate", "Aceite para barba", "Champú de menta"], searchPlaceholder: "Buscar un producto", multiple: { confirmLabel: "Sumar a la cuenta" }, quantity: { max: 5 }, answer: products }}
      />
    </View>
  );
}

function ComposerDemo() {
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [offline, setOffline] = React.useState(false);
  return (
    <View className="flex-1 bg-background">
      <View className="flex-1 items-start gap-3 p-4">
        <Text variant="muted">Con la caja vacía, el botón habla; con texto, envía; mientras contesta, detiene.</Text>
        <Button size="sm" variant="outline" onPress={() => setOffline(!offline)}>
          {offline ? "Volver a conectar" : "Sin conexión"}
        </Button>
      </View>
      <ChatComposer
        value={text}
        onChangeText={setText}
        onSend={() => {
          setText("");
          setBusy(true);
        }}
        busy={busy}
        onStop={() => setBusy(false)}
        onVoice={say("Abre la voz")}
        suggestions={["Ver quiénes fueron", "Confirmar las citas de mañana", "Recordar un día antes"]}
        offline={offline}
      />
    </View>
  );
}

const DAY_MS = 86_400_000;
const message = (id: string, role: ChatMessage["role"], text: string, rest: Partial<ChatMessage> = {}): ChatMessage => ({ id, role, text, createdAt: NOW, status: "done", ...rest });
const SAMPLE: readonly ChatMessage[] = [
  message("1", "user", "¿Quién no vino esta semana?"),
  message("2", "agent", "**4 clientes no vinieron**: $ 140.000 en citas que no se cobraron. 3 de las 4 no estaban confirmadas.", {
    card: {
      kind: "metrics",
      items: [
        { label: "No vinieron", value: "4", delta: "+1 frente a la semana pasada", tone: "negative" },
        { label: "Sin confirmar", value: "3 de 4" },
      ],
    },
    sources: [{ label: "Agenda · esta semana", detail: "Calendario › Citas" }],
  }),
  message("3", "user", "Mueve a Carlos para las 5"),
  message("4", "agent", "Hay hueco con Mateo. Así quedaría:", { actions: [MOVE], followups: ["Avisarle a Carlos", "Buscar otra hora"] }),
];

/** Un almacén en memoria con una conversación ya hecha, o vacío. */
function sampleStore(messages: readonly ChatMessage[] = []): ChatStore {
  const store = createChatStore({ persistence: null, now: () => Date.now() });
  if (messages.length) {
    store.setState(() => ({
      activeId: "hoy",
      conversations: [
        { id: "hoy", title: "¿Quién no vino esta semana?", createdAt: NOW, updatedAt: Date.now(), messages, unread: false },
        { id: "ayer", title: "Huecos del sábado", createdAt: NOW, updatedAt: Date.now() - DAY_MS, messages: messages.slice(0, 2), unread: true },
      ],
    }));
  }
  return store;
}

const IDEAS: readonly ChatIdea[] = [
  { prompt: "¿Quién no vino esta semana?", detail: "Con lo que se dejó de cobrar" },
  { prompt: "¿Qué huecos quedan el sábado?", detail: "Por barbero y por hora" },
  { prompt: "Prepara un mensaje para quien no vuelve", detail: "Lo revisas antes de enviarlo" },
];

const apply = async (_action: ChatAction, op: "apply" | "undo"): Promise<Partial<ChatAction>> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return op === "apply" ? { status: "applied", undo: {} } : { status: "undone" };
};

/** Un teléfono de mentira que «oye» una pregunta: así la voz se ve sin micrófono. */
const pretendVoice: VoiceEngine = {
  canListen: () => true,
  createRecognizer: ({ onTranscript }: RecognizerOptions) => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    return {
      start: () => {
        timers = [setTimeout(() => onTranscript("", "Quién no vino"), 900), setTimeout(() => onTranscript("¿Quién no vino esta semana?", ""), 1600)];
      },
      stop: () => timers.forEach(clearTimeout),
    };
  },
  speak: (_text, _lang, onEnd) => {
    const timer = setTimeout(() => onEnd?.(), 60_000);
    return () => clearTimeout(timer);
  },
};
const deaf: VoiceEngine = { ...pretendVoice, createRecognizer: ({ onError }) => ({ start: () => void setTimeout(() => onError?.("denied"), 0), stop: () => undefined }) };

function DemoChat({ messages, voice = pretendVoice, children }: { messages?: readonly ChatMessage[]; voice?: VoiceEngine; children: React.ReactNode }) {
  const [store] = React.useState(() => sampleStore(messages));
  const [backend] = React.useState(() => createDemoBackend({ delay: 700 }));
  return (
    <ChatProvider store={store} backend={backend} userName="Camilo" ideas={IDEAS} voice={voice} onAction={apply} onNavigate={say("Abre la agenda")}>
      {children}
    </ChatProvider>
  );
}

function ThreadDemo() {
  return (
    <DemoChat messages={SAMPLE}>
      <View className="flex-1 bg-background">
        <ChatThread conversation={{ id: "hoy", title: "Hoy", createdAt: NOW, updatedAt: NOW, unread: false, messages: SAMPLE }} onEdit={say("Corrige el mensaje")} />
      </View>
    </DemoChat>
  );
}

function ScreenDemo() {
  return (
    <DemoChat>
      <ChatScreen now={new Date(NOW)} />
    </DemoChat>
  );
}

function VoiceDemo() {
  const [denied, setDenied] = React.useState(false);
  return (
    <DemoChat key={String(denied)} voice={denied ? deaf : pretendVoice}>
      <View className="flex-1">
        <ChatVoiceMode onClose={say("Vuelve al chat")} onWrite={(text) => void toast.success(text || "Abre la caja de escribir")} />
        <View className="items-center bg-background pb-3">
          <Button size="sm" variant="ghost" onPress={() => setDenied(!denied)}>
            {denied ? "Con permiso" : "Sin permiso"}
          </Button>
        </View>
      </View>
    </DemoChat>
  );
}

export const CHAT_DEMOS: Readonly<Record<string, DemoEntry>> = {
  "clipper-orb": { title: "Orbe de Clipper", Demo: OrbDemo },
  "ai-spark-glyph": { title: "Chispa de la IA", Demo: SparkDemo },
  "ai-analyzing-state": { title: "La IA trabajando", Demo: AnalyzingDemo },
  "ai-generated-badge": { title: "Escrito con IA", Demo: BadgeDemo },
  "ai-insight-card": { title: "Hallazgo", Demo: InsightDemo },
  "ai-panel": { title: "Panel de hallazgos", Demo: PanelDemo },
  "chat-action-card": { title: "Cambio propuesto", Demo: ActionDemo },
  "chat-question-card": { title: "Pregunta con opciones", Demo: QuestionDemo },
  "chat-composer": { title: "Caja de escribir", Demo: ComposerDemo, fullScreen: true },
  "chat-thread": { title: "Hilo", Demo: ThreadDemo, fullScreen: true },
  "chat-screen": { title: "Clipper", Demo: ScreenDemo, fullScreen: true },
  "chat-voice-mode": { title: "Hablar con Clipper", Demo: VoiceDemo, fullScreen: true },
};
