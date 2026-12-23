import { Banknote } from "@/icons/glyphs/Banknote";
import { Wallet } from "@/icons/glyphs/Wallet";
import { AttentionCenter, type AttentionTopic } from "@/components/feedback";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { defineEntry, definePlayground } from "../types";
import { ATTENTION_TOPICS, attentionCenterVisual } from "./visuals";

const noop = () => undefined;

const UNPAID: AttentionTopic = {
  id: "unpaid",
  icon: Banknote,
  label: "Cuentas sin cobrar",
  hint: "Quedaron abiertas de días anteriores.",
  count: 1,
  tone: "negative",
  cases: [
    {
      id: "felipe",
      title: "Felipe Cano",
      leading: (
        <Avatar className="size-8">
          <AvatarFallback>FC</AvatarFallback>
        </Avatar>
      ),
      description: "Corte y barba · 20 dic",
      meta: "$45.000",
      action: { label: "Cobrar", icon: <Wallet />, onSelect: noop },
      onView: noop,
    },
  ],
};

const CODE = `<AttentionCenter
  label="Lo que hay por atender en Clientes"
  calmTitle="Todo al día"
  calmDetail="No hay clientes por atender."
  topics={[
    {
      id: "drifting",
      icon: TrendDown,
      label: "Se están alejando",
      hint: "Pasó su ritmo de visita y no tienen cita.",
      count: drifting.length,
      tone: "negative",
      // Una acción para todo el tema, en el pie del panel.
      action: { label: "Escribir a todos", icon: <Send />, onSelect: writeAll },
      // Sus casos: cada uno con su acción principal, o «Ver el caso».
      cases: drifting.map((client) => ({
        id: client.id,
        title: client.name,
        leading: <Avatar …/>,
        description: \`Venía cada \${client.rhythm} semanas · hace \${client.weeks}\`,
        action: { label: "Agendar", icon: <CalendarPlus />, onSelect: () => book(client.id) },
        onView: () => navigate(\`/clientes/\${client.id}\`),
      })),
    },
    // Un tema sin casos en el panel lleva a donde se atiende.
    { id: "birthdays", icon: Star, label: "Cumplen años esta semana", hint: "Un mensaje con un detalle los trae de vuelta.", count: 4, tone: "brand", onOpen: () => navigate("/clientes?cumple=semana") },
  ]}
/>`;

export const attentionCenterEntry = defineEntry({
  id: "attention-center",
  name: "AttentionCenter",
  group: "feedback",
  description:
    "Lo que una pantalla tiene por atender, en un solo elemento. Cerrado dice cuántos temas y casos hay y cuál es lo más urgente; abierto, como acordeón, enseña los temas del más urgente al menos (cuatro y «ver más»). Cada tema abre un panel con navegación —sus casos y, si hace falta, el detalle de uno— y cada caso trae su acción principal o «Ver el caso». No filtra la lista: el panel es donde se atiende.",
  importPath: 'import { AttentionCenter } from "@/components/feedback"',
  sourcePath: "src/components/feedback/AttentionCenter.tsx",
  status: "stable",
  tags: ["accordion", "drawer", "navigation", "alerts"],
  playground: definePlayground({
    controls: {
      visible: { type: "select", label: "Temas a la vista", options: ["4", "6"], default: "4" },
      calm: { type: "boolean", label: "Sin pendientes", default: false },
    },
    render: ({ visible, calm }) => (
      <div className="w-full max-w-3xl">
        <AttentionCenter label="Lo que hay por atender en Clientes" topics={calm ? [] : ATTENTION_TOPICS} visible={Number(visible)} calmTitle="Todo al día" calmDetail="No hay clientes por atender." />
      </div>
    ),
    code: () => CODE,
  }),
  examples: [
    {
      id: "open",
      title: "Abierto",
      description: "Con `defaultOpen` arranca desplegado. Los temas salen en el orden en que se pasan: el orden es la prioridad.",
      code: `<AttentionCenter defaultOpen label="…" topics={topics} calmTitle="Todo al día" calmDetail="…" />`,
      render: () => (
        <div className="w-full max-w-3xl">
          <AttentionCenter defaultOpen label="Lo que hay por atender en Clientes" topics={ATTENTION_TOPICS} calmTitle="Todo al día" calmDetail="No hay clientes por atender." />
        </div>
      ),
    },
    {
      id: "single",
      title: "Un solo tema con su propia cifra",
      description: "Con un solo tema, la frase «1 tema por atender» dice poco. `title` pone la de la pantalla, como hace Transacciones con las cuentas sin cobrar.",
      code: `<AttentionCenter label="Por cobrar" title="1 cuenta sin cobrar ($45.000)" topics={[unpaid]} calmTitle="Todo cobrado" calmDetail="No quedan cuentas abiertas." />`,
      render: () => (
        <div className="w-full max-w-3xl">
          <AttentionCenter label="Por cobrar" title="1 cuenta sin cobrar ($45.000)" topics={[UNPAID]} calmTitle="Todo cobrado" calmDetail="No quedan cuentas abiertas." />
        </div>
      ),
    },
  ],
  props: [
    { name: "label", type: "string", description: "Cómo se anuncia la pieza a un lector de pantalla." },
    { name: "topics", type: "AttentionTopic[]", description: "Los temas, del más urgente al menos. Un tema con `count` 0 no sale." },
    { name: "visible", type: "number", default: "4", description: "Cuántos temas se ven al abrir antes de «ver más»." },
    { name: "calmTitle / calmDetail", type: "string", description: "Qué decir cuando no hay nada: la pieza se pinta en verde y no se despliega." },
    { name: "title", type: "string", description: "Reemplaza la frase «N temas por atender · N casos»." },
    { name: "icon / tone", type: "GlyphIcon / AttentionTone", default: '— / "warning"', description: "Icono y tono del disco y el filete cuando hay pendientes." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Arranca desplegado." },
    { name: "AttentionTopic", type: "{ id, icon, label, hint, count, tone?, cases?, onOpen?, action? }", description: "`cases` abre el panel con ellos; sin casos, `onOpen` lleva a donde se atiende. `action` va en el pie del panel para todo el tema." },
    { name: "AttentionCase", type: "{ id, title, description?, leading?, meta?, action?, onView?, detail? }", description: "`action` es lo que se hace con el caso; sin ella, «Ver el caso» (`onView`). `detail` abre una página más adentro del panel. Las dos cierran el panel antes." },
    { name: "data-testid", type: "string", description: "Identificador para pruebas (`data-testid`) del contenedor." },
  ],
  choose: {
    when: ["Una pantalla tiene varios temas por atender, cada uno con sus casos."],
    instead: [
      { need: "Es un solo aviso con su decisión", use: "attention-strip" },
      { need: "Es un mensaje fijo, sin casos", use: "alert" },
      { need: "Hay que filtrar la lista", use: "filter-panel" },
    ],
    pitfalls: ["Bajo 1024 px, los temas y sus casos ocupan la pantalla. Un solo «Volver» sube un nivel: del caso al tema y de ahí a la página.", "No filtra la lista de abajo: los casos se atienden dentro de su panel."],
  },
  guidelines: {
    do: [
      "Úsalo arriba de una pantalla para todo lo que hay por atender en ella: un solo elemento, no una franja por motivo.",
      "Ordena los temas por urgencia: lo que cuesta dinero o clientes hoy, primero.",
      "Dale a cada caso su acción principal (llamar, escribir, cobrar, agendar); si no la tiene, basta con `onView`.",
      "Pon en `action` del tema lo que se hace con todos a la vez (ir a la cola, recordar a todos).",
    ],
    dont: [
      "No abras otro panel encima desde un caso: la acción y «Ver el caso» ya cierran el suyo.",
    ],
  },
  related: ["attention-strip", "drawer-shell", "accordion", "alert"],
  visual: attentionCenterVisual,
});
