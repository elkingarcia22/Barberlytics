import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { createChatStore } from "@/lib/chat/store";
import type { ChatAction, ChatMessage, ChatQuestion, Conversation } from "@/lib/chat/types";
import type { VoiceEngine } from "@/lib/chat/voiceTypes";
import { AiAnalyzingState, AIButton, AiGeneratedBadge, AIInsightCard, AIPanel, AiSparkGlyph, ClipperOrb } from "~/vaho/ai";
import { ChatActionCard, ChatComposer, ChatProvider, ChatQuestionCard, ChatScreen, ChatVoiceMode } from "~/vaho/chat";
import { ChatAgentMessage } from "~/vaho/chat/ChatAgentMessage";
import { Card, Chip } from "~/vaho/data-display";
import { SaveIndicator } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

const nothing = () => undefined;
/** Una hora fija: las muestras no cambian con el reloj. */
const NOW = new Date(2026, 11, 16, 10, 20).getTime();

const BARBERS: ChatQuestion = {
  title: "¿Con quién quieres la cita?",
  hint: "Los tres trabajan el sábado.",
  options: ["Mateo Vargas", "Emilio Rojas", "Andrés Gómez"],
  details: {
    "Mateo Vargas": { description: "Libre a las 3:00 p. m.", image: null },
    "Emilio Rojas": { description: "Libre a las 4:30 p. m.", image: null },
    "Andrés Gómez": { description: "Libre a las 5:15 p. m.", image: null },
  },
  otherPlaceholder: "Escribe otro nombre",
};

const MOVE: ChatAction = {
  id: "mover",
  kind: "moveAppointment",
  title: "Mover la cita de Carlos Pérez",
  rows: [
    { label: "Hora", before: "4:00 p. m.", after: "5:00 p. m." },
    { label: "Barbero", after: "Mateo Vargas" },
  ],
  warnings: ["Choca con la cita de Julián Torres, a las 5:30 p. m."],
  payload: {},
  status: "proposed",
};

const QUESTION: ChatMessage = { id: "1", role: "user", text: "¿Quién no vino esta semana?", createdAt: NOW, status: "done" };
const ANSWER: ChatMessage = {
  id: "2",
  role: "agent",
  text: "**4 clientes no vinieron.** 3 de las 4 citas no estaban confirmadas.",
  createdAt: NOW,
  status: "done",
  card: {
    kind: "metrics",
    title: "Esta semana",
    items: [
      { label: "No vinieron", value: "4", delta: "+1 frente a la pasada", tone: "negative" },
      { label: "Sin confirmar", value: "3 de 4" },
    ],
  },
  sources: [{ label: "Agenda · esta semana", detail: "Calendario › Citas" }],
  followups: ["Ver quiénes fueron", "Recordar un día antes"],
};
const TODAY: Conversation = { id: "hoy", title: "¿Quién no vino esta semana?", createdAt: NOW, updatedAt: NOW, messages: [QUESTION, ANSWER], unread: false };

/** Un teléfono de mentira: escucha y no oye nada. */
const LISTENING: VoiceEngine = {
  canListen: () => true,
  createRecognizer: () => ({ start: nothing, stop: nothing }),
  speak: () => nothing,
};
const BACKEND = { reply: async () => ({ text: ANSWER.text }) };

/** El chat con datos de muestra, en memoria. */
function SampleChat({ conversation, children }: { conversation?: Conversation; children: React.ReactNode }) {
  const [store] = React.useState(() => {
    const created = createChatStore({ persistence: null });
    created.setState(() => ({ conversations: conversation ? [conversation] : [], activeId: conversation?.id ?? null }));
    return created;
  });
  return (
    <ChatProvider store={store} backend={BACKEND} userName="Camilo" ideas={[]} voice={LISTENING} onNavigate={nothing}>
      {children}
    </ChatProvider>
  );
}

/** Anatomía y tamaños de esta familia; sus muestras están en `ai.tsx`. */
export const AI_PARTS = defineScenes({
  chip: {
    anatomia: {
      pieza: {
        hug: true,
        lead: "Una pastilla con hasta tres partes; solo el texto es obligatorio. Se toca entera y, elegida, se rellena.",
        parts: [
          { mark: "Icono (icon), delante del texto.", at: "css:[role=checkbox] svg" },
          { mark: "Texto: corto, de una o dos palabras.", at: "En riesgo" },
          { mark: "Contador (count): cuántos hay detrás del filtro.", at: "18" },
        ],
        render: () => <View className="p-3"><Chip icon={<ThemaIcon name="users" size="xs" tone="muted" />} count={18}>En riesgo</Chip></View>,
      },
    },
    tamanos: {
      sm: { skip: "En la app el chip tiene una sola medida." },
      md: { hug: true, label: "Única", note: "32 de alto, y responde en 44", render: () => <Chip count={18}>En riesgo</Chip> },
    },
  },
  "ai-button": {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "La marca: el orbe en los de contorno; en primary, el propio fondo es el poste.", at: "css:[data-testid=clipper-orb]" },
          { mark: "El texto: verbo y qué hace, en tinta normal. El degradado va en el filo.", at: "Sugerir horario" },
          { mark: "helperText: de dónde saca la IA lo que va a usar.", at: "Con las citas de las últimas 4 semanas" },
        ],
        render: () => <AIButton variant="secondary" helperText="Con las citas de las últimas 4 semanas">Sugerir horario</AIButton>,
      },
    },
    tamanos: {
      xs: { hug: true, label: "xs", note: "36 de alto, con menos aire a los lados: dentro de una fila", render: () => <AIButton size="xs" variant="secondary">Resumir</AIButton> },
      sm: { hug: true, label: "sm", note: "36 de alto: tarjetas y hojas", render: () => <AIButton size="sm" variant="secondary">Resumir</AIButton> },
      md: { hug: true, label: "md", note: "Por defecto: 44 de alto, 48 en Android", render: () => <AIButton variant="secondary">Resumir</AIButton> },
      lg: { hug: true, label: "lg", note: "52 de alto: la acción principal de una portada", render: () => <AIButton size="lg" variant="secondary">Resumir</AIButton> },
    },
  },
  "ai-analyzing-state": {
    anatomia: {
      pieza: {
        lead: "El panel, con el fondo y el borde teñidos del color de la IA.",
        parts: [
          { mark: "La chispa: el orbe de Clipper pensando.", at: "css:[data-testid=clipper-orb]" },
          { mark: "El titular (title): cambia con un fundido a cada paso y el lector lo dice.", at: "Buscando a quién no volvió" },
          { mark: "detail y el porcentaje, sobre la barra de progress.", at: ["Paso 2 de 4", "40 %", "css:[role=progressbar]"] },
          { mark: "caption: qué está pasando, en una línea.", at: "Clipper revisa las últimas visitas." },
        ],
        render: () => <AiAnalyzingState title="Buscando a quién no volvió" progress={40} detail="Paso 2 de 4" caption="Clipper revisa las últimas visitas." />,
      },
    },
  },
  "ai-generated-badge": {
    anatomia: {
      pieza: {
        lead: "Una marca de procedencia, sin pastilla. Se toca para saber de dónde sale el texto.",
        parts: [
          { mark: "El rótulo de la tarjeta, que es de quien lo usa.", at: "Resumen" },
          { mark: "El orbe quieto, de 16. Al tocarlo, un aviso dice quién lo escribió; el lector oye «Escrito con IA».", at: "css:[aria-label='Escrito con IA']" },
        ],
        render: () => (
          <Card>
            <View className="flex-row items-center gap-2">
              <Text size="sm" weight="medium" tone="secondary">Resumen</Text>
              <AiGeneratedBadge note="Lo escribió Clipper con sus últimas 5 visitas." />
            </View>
            <Text>Viene cada tres semanas con Mateo. Pide corte y barba.</Text>
          </Card>
        ),
      },
    },
  },
  "ai-spark-glyph": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La esfera con las franjas, que giran rápido mientras la IA trabaja.", at: "css:[data-testid=grande] [data-testid=clipper-orb]" },
          { mark: "El halo y el anillo: solo desde 32.", at: "css:[data-testid=grande] [data-testid=clipper-orb] > div:first-child" },
          { mark: "El titular que dice qué hace: la chispa nunca va sola.", at: "Preparando la ficha" },
          { mark: "A 18 va limpia, sin halo ni anillo, delante del texto.", at: "Rehaciendo el resumen ^1" },
        ],
        render: () => (
          <View className="items-center gap-8 py-8">
            <View testID="grande"><AiSparkGlyph size={64} /></View>
            <Text weight="semibold">Preparando la ficha</Text>
            <View className="flex-row items-center gap-2.5">
              <AiSparkGlyph size={18} scaled />
              <Text size="sm">Rehaciendo el resumen</Text>
            </View>
          </View>
        ),
      },
    },
    tamanos: {
      "18": { label: "18", hug: true, render: () => <AiSparkGlyph size={18} /> },
      "24": { label: "24", hug: true, render: () => <AiSparkGlyph size={24} /> },
      "42": { label: "42", note: "Por defecto: el panel de espera", hug: true, render: () => <View className="p-4"><AiSparkGlyph size={42} /></View> },
      "64": { label: "64", hug: true, render: () => <View className="p-6"><AiSparkGlyph size={64} /></View> },
    },
  },
  "clipper-orb": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El halo: el resplandor de los colores de la IA, que se aviva al pensar.", at: "css:[data-testid=clipper-orb] > div:first-child" },
          { mark: "El anillo fino que lo bordea. Se quita con bare, igual que el halo.", at: "css:[data-testid=clipper-orb] > div:nth-child(2)" },
          { mark: "La esfera, con las franjas del poste a 45°. Con live suben sin salto; sin él, va quieta.", at: "css:[data-testid=franjas]" },
        ],
        render: () => (
          <View className="items-center p-14">
            <View className="items-center justify-center">
              <ClipperOrb size={128} />
              <View testID="franjas" className="absolute size-20" />
            </View>
          </View>
        ),
      },
    },
    tamanos: {
      "20": { label: "20", hug: true, render: () => <ClipperOrb size={20} bare /> },
      "32": { label: "32", note: "Desde aquí lleva halo y anillo", hug: true, render: () => <View className="p-3"><ClipperOrb size={32} /></View> },
      "64": { label: "64", hug: true, render: () => <View className="p-6"><ClipperOrb size={64} /></View> },
      "128": { label: "128", note: "Por defecto: portada y voz", hug: true, render: () => <View className="p-11"><ClipperOrb size={128} /></View> },
    },
  },
  "save-indicator": {
    anatomia: {
      pieza: {
        hug: true,
        parts: [
          { mark: "El icono del estado. Al guardar, su lugar lo ocupa el giro.", at: "css:[data-testid=guardado] svg" },
          { mark: "El texto: el del estado o label. En «Guardado» suma la hora (timestamp).", at: "Guardado a las 10:42 a. m." },
          { mark: "«Intentar de nuevo» (onRetry), solo si no se guardó.", at: "Intentar de nuevo" },
        ],
        render: () => (
          <View className="gap-4 p-3">
            <View testID="guardado"><SaveIndicator status="saved" timestamp="10:42 a. m." /></View>
            <SaveIndicator status="error" onRetry={nothing} />
          </View>
        ),
      },
    },
  },
  "ai-insight-card": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El tipo, con su icono y su rótulo.", at: ["css:[aria-label^='Riesgo'] svg ^1", "Riesgo"] },
          { mark: "La confianza (confidence): baja, media o alta.", at: "Confianza alta ^1" },
          { mark: "El titular (title) y su explicación (description).", at: ["29 clientes no vuelven hace 45 días", "Venían cada tres semanas y ya se saltaron dos visitas."] },
          { mark: "En qué se basa (evidence) y qué cambia (impact), uno debajo del otro.", at: ["En qué se basa", "$ 1.015.000 al mes que dejan de entrar"] },
          { mark: "La acción (actionLabel y onAction): la fila de abajo, lo único que se toca.", at: "css:[role=button]" },
        ],
        render: () => (
          <AIInsightCard
            type="risk"
            confidence="high"
            title="29 clientes no vuelven hace 45 días"
            description="Venían cada tres semanas y ya se saltaron dos visitas."
            evidence="Citas de septiembre a diciembre"
            impact="$ 1.015.000 al mes que dejan de entrar"
            actionLabel="Preparar un mensaje"
            onAction={nothing}
          />
        ),
      },
    },
  },
  "ai-panel": {
    anatomia: {
      pieza: {
        lead: "Una tarjeta teñida del color de la IA, con cuatro zonas.",
        parts: [
          { mark: "La cabecera: el orbe de Clipper, title y description.", at: ["css:[data-testid=clipper-orb]", "Hallazgos", "412 citas de diciembre"] },
          { mark: "actions, a la derecha. Si no caben, bajan a la línea siguiente.", at: "css:[role=button]" },
          { mark: "El cuerpo: las tarjetas en columna (o la espera, el vacío o el error).", at: "css:[aria-label^='Riesgo'] ^2" },
          { mark: "footer, bajo una línea.", at: "Clipper puede equivocarse. Revisa antes de actuar." },
        ],
        render: () => (
          <AIPanel
            title="Hallazgos"
            description="412 citas de diciembre"
            actions={<Button size="sm" variant="outline">Actualizar</Button>}
            footer={<Text size="xs" tone="muted">Clipper puede equivocarse. Revisa antes de actuar.</Text>}
          >
            <AIInsightCard type="risk" confidence="high" title="29 clientes no vuelven hace 45 días" />
            <AIInsightCard type="opportunity" title="El martes en la tarde sobra una silla" />
          </AIPanel>
        ),
      },
    },
  },
  "chat-composer": {
    anatomia: {
      pieza: {
        lead: "La caja de escribir de todo el chat, pegada al teclado.",
        parts: [
          { mark: "Las sugerencias para seguir (suggestions): se deslizan de lado y, al tocar una, se envía.", at: "css:[aria-label='Sugerencias para seguir']" },
          { mark: "El texto: crece hasta 6 líneas. Intro baja de línea, no envía.", at: "css:textarea ^1" },
          { mark: "Un solo botón que cambia: hablar con la caja vacía, enviar con texto y detener mientras Clipper contesta.", at: "Hablar con Clipper" },
        ],
        render: () => <ChatComposer value="" onChangeText={nothing} onSend={nothing} onVoice={nothing} suggestions={["Huecos del sábado", "Quién no vino", "Citas sin confirmar"]} />,
      },
    },
  },
  "chat-thread": {
    anatomia: {
      pieza: {
        lead: "Una respuesta completa de Clipper.",
        parts: [
          { mark: "El orbe y el nombre: quién habla.", at: "Clipper ^1" },
          { mark: "El texto, con negritas y listas.", at: "4 clientes no vinieron. 3 de las 4 citas no estaban confirmadas." },
          { mark: "La tarjeta de datos (card): cifras o barras.", at: "Esta semana ^1" },
          { mark: "Las fuentes, siempre a la vista con su detalle.", at: ["Fuentes", "Agenda · esta semana — Calendario › Citas"] },
          { mark: "Las acciones: copiar, oír, calificar y pedir otra respuesta (solo en la última). Las sugerencias van sobre la caja de escribir.", at: ["Copiar", "Responder de nuevo"] },
        ],
        render: () => (
          <SampleChat>
            <ChatAgentMessage message={ANSWER} isLast onFinish={nothing} onShown={nothing} onRegenerate={nothing} onAnswer={nothing} onFeedback={nothing} />
          </SampleChat>
        ),
      },
    },
  },
  "chat-question-card": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La pregunta (title) y su ayuda (hint).", at: ["¿Con quién quieres la cita?", "Los tres trabajan el sábado."] },
          { mark: "Cada opción es una fila de 56 con su descripción. Al tocarla responde y la tarjeta se pliega.", at: "Mateo Vargas, Libre a las 3:00 p. m. ^1" },
          { mark: "«Otro»: escribir una respuesta que no está.", at: "Otro ^1" },
        ],
        render: () => <ChatQuestionCard question={BARBERS} active onAnswer={nothing} />,
      },
    },
  },
  "chat-action-card": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El título y el estado: Propuesta, Aplicado, Deshecho…", at: ["Mover la cita de Carlos Pérez", "Propuesta ^1"] },
          { mark: "Las filas: lo de antes tachado y lo nuevo al lado.", at: "css:[aria-label^='Hora:'] ^1" },
          { mark: "Los avisos (warnings).", at: "Choca con la cita de Julián Torres, a las 5:30 p. m. ^1" },
          { mark: "Aplicar o Descartar; una vez aplicada, Deshacer.", at: ["css:[role=button]", "Descartar"] },
        ],
        render: () => <ChatActionCard action={MOVE} onApply={nothing} onDiscard={nothing} />,
      },
    },
  },
  "chat-screen": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Cabecera, hilo y caja en una pantalla. El historial es otra.",
        parts: [
          { mark: "La cabecera: «Nuevo chat» y el menú que abre las conversaciones anteriores, en otra pantalla.", at: ["Nuevo chat", "Más acciones"] },
          { mark: "El hilo de la conversación activa.", at: ["¿Quién no vino esta semana?", "Esta semana ^1", "Responder de nuevo"] },
          { mark: "Las sugerencias para seguir, justo sobre la caja.", at: ["Ver quiénes fueron", "Recordar un día antes"] },
          { mark: "La caja de escribir, siempre abajo: sube con el teclado.", at: ["css:textarea ^1", "Hablar con Clipper"] },
        ],
        render: () => (
          <SampleChat conversation={TODAY}>
            <Stack.Screen options={{ headerShown: true }} />
            <ChatScreen now={new Date(NOW)} onClose={nothing} onHistory={nothing} onVoice={nothing} />
          </SampleChat>
        ),
      },
    },
  },
  "chat-voice-mode": {
    anatomia: {
      pieza: {
        full: true,
        lead: "La pantalla de voz entera: se habla, se oye y siempre se puede escribir.",
        parts: [
          { mark: "El aviso de arriba: micrófono activo, con el punto rojo, o apagado.", at: "Micrófono activo ^1" },
          { mark: "El orbe: late mientras escucha y gira rápido mientras piensa. No se toca.", at: "css:[data-testid=clipper-orb]" },
          { mark: "Lo que Clipper oye, entre comillas. Al contestar, la respuesta queda escrita debajo.", at: ["Di lo que necesitas", "Haz una pausa y te contesto."] },
          { mark: "Los botones: escribir, pausar o retomar el micrófono (el grande) y enviar sin esperar la pausa.", at: ["Escribir ^1", "Pausar", "Enviar ^1"] },
        ],
        render: () => <SampleChat><ChatVoiceMode onClose={nothing} onWrite={nothing} /></SampleChat>,
      },
    },
  },
});
