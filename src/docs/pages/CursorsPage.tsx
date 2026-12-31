import { ThemaIcon } from "@/icons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { GlowCard } from "./dos/DosBits";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { CursorAgenda } from "./cursors/CursorAgenda";
import { CursorImage, UnusedCursorList, UsedCursorTiles } from "./cursors/CursorTiles";
import { ACTION_ROWS } from "./cursors/cursorsData";
import { UNUSED_CURSOR_IDS, USED_CURSOR_IDS } from "./cursors/nativeCursorDocs";

/** Una cita de muestra con un puntero encima. */
function Card({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="relative w-64 rounded-none bg-card p-3 text-left shadow-card">
      <p className="text-sm font-semibold text-text-primary">{title}</p>
      <p className="text-xs text-text-muted">{note}</p>
      <span className="absolute -bottom-3 right-8">{children}</span>
    </div>
  );
}

function Slot({ label, className }: { label?: string; className?: string }) {
  return (
    <div className={cn("relative flex h-16 w-64 items-center justify-center rounded-lg border text-sm", className)}>
      {label}
      <CursorImage id="pointer" className="absolute -bottom-3 right-8" />
    </div>
  );
}

const RULES: readonly DosCase[] = [
  {
    title: "La mano abierta no miente",
    bad: { node: <Card title="Carlos Rojas" note="Cobrada"><CursorImage id="grab" /></Card>, note: "Una cita cobrada no se mueve: la mano abierta promete algo que no pasa." },
    good: { node: <Card title="Carlos Rojas" note="Cobrada"><CursorImage id="pointer" /></Card>, note: "Solo se puede abrir, y eso es lo que dice la mano con dedo." },
  },
  {
    title: "El puntero acompaña, no explica solo",
    bad: { node: <Slot className="border-transparent" />, note: "Sin nada a la vista, quien usa el dedo o el teclado no se entera." },
    good: { node: <Slot label="10:30 · Agendar" className="border-primary/40 bg-primary/5 text-primary" />, note: "La zona cambia de color y tiene nombre; el puntero lo refuerza." },
  },
];

const DOES = [
  "Usa siempre el puntero del sistema: la gente ya lo lee.",
  "Pon `cursor-grab` únicamente en lo que de verdad se arrastra, y `cursor-grabbing` mientras dura.",
  "Con `cursor-not-allowed`, di al lado por qué no se puede.",
  "Pon `cursor-help` en el icono que solo explica. Si al pulsarlo abre algo, va la mano.",
  "Pon `cursor-progress` sobre cifras que se están actualizando y siguen a la vista, con `aria-busy`.",
  "Si un botón cubre una tarjeta, ponle `cursor-inherit` para que no tape el puntero de la tarjeta.",
];
const DONTS = [
  "No cambies la mano de los botones: guardar, cobrar y borrar van con la de siempre.",
  "No escondas el puntero con `cursor-none` en una pantalla de trabajo.",
  "No uses el puntero como única señal de carga: para eso están el skeleton y el estado del botón.",
  "No dibujes punteros propios con `url(...)`, tampoco los del oficio.",
];

const CLASSES_CODE = `<li className="cursor-grab active:cursor-grabbing">…</li>
<button className="cursor-pointer">…</button>`;

function ActionTable() {
  return (
    <GlowCard className="p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Si la persona va a…</TableHead>
            <TableHead>Puntero</TableHead>
            <TableHead>Dónde</TableHead>
            <TableHead>Clase</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ACTION_ROWS.map((row) => (
            <TableRow key={row.action} className={row.cls}>
              <TableCell className="font-medium text-text-primary">{row.action}</TableCell>
              <TableCell>
                <span className="flex items-center gap-2">
                  {row.art.map((id) => <CursorImage key={id} id={id} size={24} className="shrink-0" />)}
                  {row.cursor}
                </span>
              </TableCell>
              <TableCell className="text-text-muted">{row.place}</TableCell>
              <TableCell className="font-mono text-xs text-text-muted">{row.cls}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </GlowCard>
  );
}

const GROUPS: DosGroup[] = [
  {
    id: "punteros",
    label: "Los punteros",
    sections: [
      { id: "en-uso", title: "Los que usamos", lead: "Pasa el ratón por cada tarjeta para verlo. El dibujo es una guía: cada equipo pinta el suyo.", content: <UsedCursorTiles /> },
      { id: "sin-uso", title: "Los que existen y no usamos", lead: "El navegador los ofrece. Aquí está qué dicen y qué va en su lugar.", content: <UnusedCursorList /> },
    ],
  },
  {
    id: "acciones",
    label: "Acciones",
    sections: [
      { id: "agenda", title: "Pruébalo en la agenda", lead: "La agenda del producto en pequeño: cada zona avisa lo que va a pasar.", content: <CursorAgenda /> },
      { id: "tabla", title: "Qué puntero va con qué acción", lead: "Pasa por una fila para verlo.", content: <ActionTable /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      {
        id: "para-todos",
        title: "Nunca la única señal",
        lead: "En un celular no hay puntero, y con teclado tampoco.",
        content: (
          <Guidelines
            does={[
              "Cada zona que cambia el puntero también tiene nombre para el lector de pantalla y foco visible.",
              "Quien agranda el puntero o le cambia el color en su equipo lo conserva: es el del sistema.",
            ]}
            donts={[]}
          />
        ),
      },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "clases", title: "En clases", lead: "Una clase por acción.", content: <CodeCard code={CLASSES_CODE} /> },
    ],
  },
];

const AI_BRIEF =
  "Punteros en Vaho: cursor-pointer activa, cursor-grab/grabbing solo en lo que se arrastra, cursor-text escribe, cursor-ns-resize, cursor-col-resize y cursor-row-resize estiran, cursor-crosshair marca un punto, cursor-zoom-in abre una foto, cursor-help en el icono que solo explica, cursor-progress sobre cifras que se actualizan y siguen a la vista, cursor-not-allowed siempre con el motivo al lado. No hay punteros propios. Los demás de CSS (wait, move, copy…) no se usan. El puntero no es la única señal.";

export function CursorsPage() {
  return (
    <DosDocLayout
      title="Punteros"
      lead="El puntero avisa qué va a pasar antes del clic."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="pointer" size="xs" />}>{USED_CURSOR_IDS.length} en uso</DosChip>
          <DosChip>{UNUSED_CURSOR_IDS.length} sin usar</DosChip>
        </>
      }
      actions={<CopyAction text={AI_BRIEF} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
