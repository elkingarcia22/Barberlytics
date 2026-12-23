import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { ClipboardCheck } from "@/icons/glyphs/ClipboardCheck";
import { GraduationCap } from "@/icons/glyphs/GraduationCap";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { Send } from "@/icons/glyphs/Send";
import { UserX } from "@/icons/glyphs/UserX";
import { AttentionCenter, type AttentionTopic } from "@/components/feedback";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { defineEntry, definePlayground } from "../types";
import { attentionCenterVisual } from "./visuals";

const noop = () => undefined;
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
const person = (name: string) => (
  <Avatar className="size-8">
    <AvatarFallback>{initials(name)}</AvatarFallback>
  </Avatar>
);

const TOPICS: readonly AttentionTopic[] = [
  {
    id: "overdue",
    icon: Hourglass,
    label: "Evaluaciones vencidas",
    hint: "Pasó la fecha de cierre y no la entregaron.",
    count: 3,
    tone: "negative",
    action: { label: "Recordar a todos", icon: <Send />, onSelect: noop },
    cases: [
      { id: "e1", title: "Andrés Gil", leading: person("Andrés Gil"), description: "Evaluación 360 · venció hace 4 días", action: { label: "Recordar", icon: <Send />, onSelect: noop }, onView: noop },
      { id: "e2", title: "Bruno Díaz", leading: person("Bruno Díaz"), description: "Evaluación 360 · venció hace 2 días", action: { label: "Recordar", icon: <Send />, onSelect: noop }, onView: noop },
      {
        id: "e3",
        title: "Camilo Ruiz",
        leading: person("Camilo Ruiz"),
        description: "Autoevaluación · venció ayer",
        onView: noop,
        detail: <p className="text-sm text-text-secondary">Lleva 3 de 5 preguntas. Su líder ya entregó la suya.</p>,
      },
    ],
  },
  {
    id: "unassigned",
    icon: UserX,
    label: "Sin líder asignado",
    hint: "Nadie aprueba sus objetivos ni sus ausencias.",
    count: 2,
    tone: "warning",
    cases: [
      { id: "u1", title: "Diego Mora", leading: person("Diego Mora"), description: "Operaciones · ingresó hace 10 días", action: { label: "Asignar líder", onSelect: noop }, onView: noop },
      { id: "u2", title: "Esteban Rojas", leading: person("Esteban Rojas"), description: "Ventas · cambió de área", action: { label: "Asignar líder", onSelect: noop }, onView: noop },
    ],
  },
  { id: "courses", icon: GraduationCap, label: "Cursos obligatorios sin empezar", hint: "Vencen este mes.", count: 7, tone: "warning", onOpen: noop },
  { id: "surveys", icon: ClipboardCheck, label: "Encuestas por cerrar", hint: "Tienen menos del 50 % de respuestas.", count: 1, tone: "neutral", onOpen: noop },
  { id: "one-on-one", icon: CalendarPlus, label: "1:1 sin agendar", hint: "Más de un mes sin conversación con su líder.", count: 4, tone: "brand", onOpen: noop },
];

const CODE = `<AttentionCenter
  label="Lo que hay por atender en el equipo"
  calmTitle="Todo al día"
  calmDetail="Nadie tiene nada pendiente."
  topics={[
    {
      id: "overdue",
      icon: Hourglass,
      label: "Evaluaciones vencidas",
      hint: "Pasó la fecha de cierre y no la entregaron.",
      count: overdue.length,
      tone: "negative",
      // Una acción para todo el tema, en el pie del panel.
      action: { label: "Recordar a todos", icon: <Send />, onSelect: remindAll },
      // Sus casos: cada uno con su acción principal, o «Ver el caso».
      cases: overdue.map((row) => ({
        id: row.id,
        title: row.name,
        leading: <Avatar …/>,
        description: \`\${row.form} · venció \${ago(row.dueAt)}\`,
        action: { label: "Recordar", icon: <Send />, onSelect: () => remind(row.id) },
        onView: () => navigate(\`/personas/\${row.id}\`),
      })),
    },
    // Un tema sin casos en el panel lleva a donde se atiende.
    { id: "courses", icon: GraduationCap, label: "Cursos sin empezar", hint: "Vencen este mes.", count: 7, onOpen: () => navigate("/cursos?estado=sin-empezar") },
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
        <AttentionCenter label="Lo que hay por atender en el equipo" topics={calm ? [] : TOPICS} visible={Number(visible)} calmTitle="Todo al día" calmDetail="Nadie tiene nada pendiente." />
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
          <AttentionCenter defaultOpen label="Lo que hay por atender en el equipo" topics={TOPICS} calmTitle="Todo al día" calmDetail="Nadie tiene nada pendiente." />
        </div>
      ),
    },
    {
      id: "single",
      title: "Un solo tema con su propia cifra",
      description: "Con un solo tema, la frase «1 tema por atender» dice poco. `title` pone la de la pantalla, como hace Transacciones con las cuentas sin cobrar.",
      code: `<AttentionCenter title="4 cuentas de días anteriores sin cobrar ($ 182.000)" topics={[unpaid]} … />`,
      render: () => (
        <div className="w-full max-w-3xl">
          <AttentionCenter title="2 evaluaciones vencidas esta semana" label="Evaluaciones vencidas" topics={[TOPICS[0]]} calmTitle="" calmDetail="" />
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
      "Dale a cada caso su acción principal (recordar, asignar, cobrar, agendar); si no la tiene, basta con `onView`.",
      "Pon en `action` del tema lo que se hace con todos a la vez (ir a la cola, recordar a todos).",
    ],
    dont: [
      "No abras otro panel encima desde un caso: la acción y «Ver el caso» ya cierran el suyo.",
    ],
  },
  related: ["attention-strip", "drawer-shell", "accordion", "alert"],
  visual: attentionCenterVisual,
});
