import * as React from "react";
import { toast } from "sonner";
import { DataListBlock } from "@/components/blocks";
import { MetricCard } from "@/components/charts";
import { StatusBadge, type StatusVocabulary } from "@/components/data-display";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { ListItem } from "@/components/data-display/ListItem";
import { AttentionCenter, type AttentionTopic } from "@/components/feedback";
import { DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead, PanelField, PanelQuestion } from "@/components/panel";
import { Button } from "@/components/ui/button";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { MessageCircleWarning } from "@/icons/glyphs/MessageCircleWarning";
import { PhoneCall } from "@/icons/glyphs/PhoneCall";
import { PhoneMissed } from "@/icons/glyphs/PhoneMissed";
import { CodeBlock } from "../../components/CodeBlock";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import type { DosGroup } from "../dos/DosDocLayout";
import { CLIENTS, money, type DemoClient } from "./patrones/data";
import { DemoScreen, PatternPage, PersonAvatar, RuleRows, ScreenAnatomy, Sketch, SketchRows, type AnatomyPart } from "./patrones/kit";

type Task = "call" | "retry" | "book";
interface Case {
  id: string;
  client: DemoClient;
  task: Task;
  result: "booked" | "noReply" | null;
}

const TASKS: readonly Task[] = ["call", "retry", "book"];
const TASK_STATUS: StatusVocabulary<Task> = {
  call: { variant: "warning", label: "Llamar", icon: PhoneCall, hint: "Pasó su ritmo y nadie le ha escrito" },
  retry: { variant: "info", label: "Volver a llamar", icon: PhoneMissed, hint: "No contestó la última vez" },
  book: { variant: "positive", label: "Agendar", icon: CalendarPlus, hint: "Dijo que sí: falta la hora" },
};
const RESULT_STATUS: StatusVocabulary<"booked" | "noReply"> = { booked: { variant: "positive", label: "Agendó" }, noReply: { variant: "neutral", label: "No contestó" } };

const TASK_LABEL: Readonly<Record<Task, string>> = { call: "Toca llamar", retry: "Toca volver a llamar", book: "Toca agendar" };

const INITIAL: readonly Case[] = CLIENTS.filter((client) => client.rhythm !== "onTime")
  .sort((a, b) => b.perYear - a.perYear)
  .map((client, index) => ({ id: client.id, client, task: TASKS[index % TASKS.length], result: null }));

const COLUMNS: readonly TableColumnSpec[] = [
  { id: "client", label: "Cliente" },
  { id: "days", label: "Sin venir" },
  { id: "state", label: "Qué sigue" },
  { id: "value", label: "Al año" },
];

const cellsOf = (onOpen: (id: string) => void): TableColumnCells<Case> => ({
  client: {
    head: "Cliente",
    cell: (row) => (
      <button type="button" onClick={() => onOpen(row.id)} className="rounded font-medium text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {row.client.name}
      </button>
    ),
  },
  days: { head: "Sin venir", cell: (row) => `${row.client.days} días`, cellClassName: "tabular-nums text-text-secondary" },
  state: { head: "Qué sigue", cell: (row) => <CaseState item={row} /> },
  value: { head: "Al año", headClassName: "text-right", cell: (row) => money(row.client.perYear), cellClassName: "text-right tabular-nums" },
});

function CaseState({ item }: { item: Case }) {
  return item.result ? <StatusBadge status={item.result} vocabulary={RESULT_STATUS} /> : <StatusBadge status={item.task} vocabulary={TASK_STATUS} />;
}

/** El molde entero: cifras, avisos, tabla y panel. Resolver un caso lo pasa de «Por hacer» a «Resultados». */
function FollowUpDemo() {
  const [cases, setCases] = React.useState(INITIAL);
  const [view, setView] = React.useState("todo");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const todo = cases.filter((item) => item.result === null);
  const done = cases.filter((item) => item.result !== null);
  const open = cases.find((item) => item.id === openId);
  const resolve = (result: "booked" | "noReply") => {
    setCases((current) => current.map((item) => (item.id === openId ? { ...item, result } : item)));
    setOpenId(null);
    toast.success(result === "booked" ? "Cita agendada" : "Queda anotado que no contestó");
  };
  const retry = todo.filter((item) => item.task === "retry");
  const topics: readonly AttentionTopic[] = [
    {
      id: "retry",
      icon: PhoneMissed,
      label: "No contestaron y toca insistir",
      hint: "Pasaron tres días desde la última llamada.",
      count: retry.length,
      tone: "warning",
      cases: retry.map((item) => ({ id: item.id, title: item.client.name, description: `${item.client.barber} · hace ${item.client.days} días`, leading: <PersonAvatar name={item.client.name} />, onView: () => setOpenId(item.id) })),
    },
  ];
  return (
    <DemoScreen url={`barberlytics.com/clientes/seguimiento${view === "todo" ? "" : "?vista=resultados"}${open ? `${view === "todo" ? "?" : "&"}caso=${open.id}` : ""}`}>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Por hacer" value={todo.length} caption="personas a quienes contactar" />
        <MetricCard label="Por recuperar" value={money(todo.reduce((sum, item) => sum + item.client.perYear, 0))} caption="al año" />
        <MetricCard label="Volvieron" value={done.filter((item) => item.result === "booked").length} caption="de los que contactaste" tone="positive" />
      </div>
      <AttentionCenter label="Por atender en Seguimiento" topics={topics.filter((topic) => topic.count > 0)} calmTitle="Nada urgente" calmDetail="Sigue con la lista de abajo." />
      <DataListBlock
        tableId="docs-patron-seguimiento"
        title="Seguimiento"
        description={view === "todo" ? "A quién llamar, del que más deja al que menos" : "En qué terminó cada llamada"}
        noun="casos"
        rows={view === "todo" ? todo : done}
        columns={COLUMNS}
        cells={cellsOf(setOpenId)}
        getRowId={(row) => row.id}
        views={[
          { id: "todo", label: "Por hacer", count: todo.length },
          { id: "done", label: "Resultados", count: done.length },
        ]}
        view={view}
        onViewChange={setView}
        pageSize={5}
        renderListItem={(row) => <ListItem size="sm" leading={<PersonAvatar name={row.client.name} />} title={row.client.name} description={`Hace ${row.client.days} días`} actions={<CaseState item={row} />} onClick={() => setOpenId(row.id)} />}
        showCount={false}
        fit
      />
      {done.length > 0 && (
        <Button size="sm" variant="ghost" className="self-start" onClick={() => setCases(INITIAL)}>
          Empezar de nuevo
        </Button>
      )}
      <DrawerShell
        open={open !== undefined}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open?.client.name}
        description={open ? `Con ${open.client.barber}` : undefined}
        leading={open ? <PersonAvatar name={open.client.name} /> : undefined}
        size="lg"
        actions={
          open && open.result === null ? (
            <>
              <Button variant="outline" onClick={() => resolve("noReply")}>
                No contestó
              </Button>
              <Button onClick={() => resolve("booked")}>Agendar</Button>
            </>
          ) : undefined
        }
      >
        {open && (
          <div className="flex flex-col gap-5">
            <PanelCard tone="warning">
              <PanelCardHead eyebrow={open.result ? "Resuelto" : TASK_LABEL[open.task]} title={`${open.client.days} días sin venir`} lead={`Deja ${money(open.client.perYear)} al año`} />
            </PanelCard>
            <PanelQuestion title="Cómo contactarlo">
              <PanelField eyebrow="Celular" value="300 123 4567" icon="phone" />
              <PanelField eyebrow="Su barbero" value={open.client.barber} icon="scissors" />
            </PanelQuestion>
          </div>
        )}
      </DrawerShell>
    </DemoScreen>
  );
}

const PARTS: readonly AnatomyPart[] = [
  { id: "figures", title: "Tres cifras", text: "Cuánto hay por hacer, cuánto vale y qué se logró.", className: "col-span-12 h-16" },
  { id: "attention", title: "Por atender", text: "Lo que no puede esperar, por temas. Debajo de las cifras y encima de la lista.", className: "col-span-12 h-14" },
  { id: "views", title: "Por hacer y Resultados", text: "Dos vistas de la misma tabla. Un caso resuelto pasa solo a la segunda.", className: "col-span-12 h-10" },
  { id: "table", title: "La lista", text: "Un caso por persona, del que más importa al que menos, con lo que sigue.", className: "col-span-7 h-36" },
  { id: "case", title: "El caso", text: "Un cajón con lo necesario para actuar y el botón que lo resuelve.", className: "col-span-5 h-36" },
];

const ENTRY = [
  { name: "Se puede resolver hoy", text: "Tiene una acción: llamar, cobrar, aprobar. Si solo informa, es una cifra." },
  { name: "Empeora si se deja", text: "Se pierde dinero, una cita o un cliente. Si puede esperar, ya está en la lista." },
  { name: "Se explica en una línea", text: "Qué pasó y a cuántos. El detalle aparece al abrir el tema." },
  { name: "No filtra la lista", text: "Abre sus propios casos. La tabla de abajo se queda como estaba." },
  { name: "Cuando no hay nada", text: "Lo dice en una línea tranquila. No desaparece ni deja un hueco." },
];

const RULES: readonly DosCase[] = [
  {
    title: "Los avisos, agrupados por tema",
    bad: {
      note: "Un aviso por persona: cinco franjas antes de llegar a la lista.",
      node: (
        <Sketch>
          {CLIENTS.slice(0, 4).map((client) => (
            <div key={client.id} className="flex items-center gap-2 rounded-xl bg-warning/15 px-3 py-2 text-xs text-text-primary">
              <MessageCircleWarning className="size-3.5" />
              {client.name} no contestó
            </div>
          ))}
        </Sketch>
      ),
    },
    good: {
      note: "Un tema con su conteo; los casos están dentro.",
      node: (
        <div className="w-[440px]">
          <AttentionCenter label="Por atender" calmTitle="" calmDetail="" topics={[{ id: "a", icon: PhoneMissed, label: "No contestaron", hint: "Toca insistir", count: 4, tone: "warning" }]} />
        </div>
      ),
    },
  },
  {
    title: "Se dice qué sigue",
    bad: {
      note: "«Abierto» en todas las filas: hay que entrar en cada una.",
      node: <CaseSketch labels={["Abierto", "Abierto", "Abierto"]} />,
    },
    good: {
      note: "La fila ya dice qué hacer con esa persona.",
      node: <CaseSketch />,
    },
  },
  {
    title: "Resultados, no un archivo",
    bad: {
      note: "El caso resuelto desaparece: nadie sabe si sirvió llamar.",
      node: (
        <Sketch>
          <p className="text-sm font-semibold text-text-primary">Por hacer · 0</p>
          <SketchRows count={1} />
        </Sketch>
      ),
    },
    good: {
      note: "Pasa a Resultados con su desenlace.",
      node: (
        <Sketch>
          <p className="text-sm font-semibold text-text-primary">Resultados · 2</p>
          <ListItem size="sm" title="Julián Mora" description="Lo llamó Daniela" actions={<StatusBadge status="booked" vocabulary={RESULT_STATUS} />} />
          <ListItem size="sm" title="Carlos Rojas" description="Lo llamó Mateo" actions={<StatusBadge status="noReply" vocabulary={RESULT_STATUS} />} />
        </Sketch>
      ),
    },
  },
];

function CaseSketch({ labels }: { labels?: readonly string[] }) {
  return (
    <Sketch>
      {INITIAL.slice(0, 3).map((item, index) => (
        <ListItem key={item.id} size="sm" title={item.client.name} description={`Hace ${item.client.days} días`} actions={labels ? <StatusBadge status="neutral" label={labels[index]} /> : <CaseState item={item} />} />
      ))}
    </Sketch>
  );
}

const CODE = `<div className="grid gap-4 md:grid-cols-3">{/* tres MetricCard */}</div>

<AttentionCenter
  label="Por atender en Seguimiento"
  topics={temas}                       // cada uno con sus cases y su acción
  calmTitle="Nada urgente"
  calmDetail="Sigue con la lista de abajo."
/>

<DataListBlock
  title="Seguimiento"
  views={[{ id: "hacer", label: "Por hacer", count: 12 }, { id: "resultados", label: "Resultados", count: 28 }]}
  view={url.get("vista") ?? "hacer"}
  onViewChange={(vista) => url.setMany({ vista, caso: null })}
  …
/>

<DrawerShell open={caso !== null} title={caso?.name} actions={<Button>Agendar</Button>}>
  <PanelCard tone="warning"><PanelCardHead eyebrow="Sin venir" title="47 días" /></PanelCard>
</DrawerShell>`;

const BRIEF =
  "Seguimiento en Vaho, siempre en este orden: 3 MetricCard (cuánto hay, cuánto vale, qué se logró) → AttentionCenter (temas con conteo y casos dentro, no filtra la lista) → DataListBlock con views «Por hacer» y «Resultados» → DrawerShell del caso, abierto con ?caso=. Un caso por persona; la insignia dice qué sigue (StatusBadge con vocabulary), no «abierto». Un tema entra en Por atender solo si se puede resolver hoy y empeora si se deja. Un caso resuelto pasa a Resultados con su desenlace.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "en-vivo", title: "El molde en vivo", lead: "Toca a una persona y resuelve su caso: pasa de «Por hacer» a «Resultados» y las cifras cambian.", content: <FollowUpDemo /> },
      { id: "anatomia", title: "De qué se compone", lead: "El orden no cambia de un módulo a otro.", content: <ScreenAnatomy parts={PARTS} label="Partes del seguimiento" /> },
      { id: "entrar", title: "Qué merece estar en «Por atender»", lead: "Si todo está ahí, nada lo está.", content: <RuleRows rows={ENTRY} /> },
    ],
  },
  { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }] },
  { id: "codigo", label: "Código", sections: [{ id: "codigo-seguimiento", title: "La pantalla", content: <CodeBlock code={CODE} language="tsx" /> }] },
];

/** El molde de una pantalla de trabajo: cifras, lo urgente, la lista de casos y el panel que los resuelve. */
export function SeguimientoPage() {
  return <PatternPage title="Por atender y Seguimiento" lead="El molde de una pantalla donde hay que actuar sobre personas, una por una." pieces="AttentionCenter · DataListBlock · DrawerShell" brief={BRIEF} groups={GROUPS} link={{ href: "#/components/attention-center", label: "Ficha de AttentionCenter" }} />;
}
