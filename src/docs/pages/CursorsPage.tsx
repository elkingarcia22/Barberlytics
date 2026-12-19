import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { GlowCard } from "./dos/DosBits";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { CursorAgenda } from "./cursors/CursorAgenda";
import { BarberCursorTiles, CursorImage, UnusedCursorList, UsedCursorTiles } from "./cursors/CursorTiles";
import { ACTION_ROWS, BARBER_CURSOR_DOCS } from "./cursors/cursorsData";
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
      <CursorImage id="book" className="absolute -bottom-3 right-8" />
    </div>
  );
}

const RULES: readonly DosCase[] = [
  {
    title: "El dibujo, solo en acciones del oficio",
    bad: {
      node: (
        <div className="relative">
          <Button>Guardar cambios</Button>
          <CursorImage id="book" className="absolute -bottom-5 right-4" />
        </div>
      ),
      note: "Guardar no es cortar. Con tijeras en todos los botones dejan de avisar algo.",
    },
    good: { node: <Slot label="10:30 · Agendar" className="border-primary/40 bg-primary/5 text-primary" />, note: "Un espacio libre de la agenda: las tijeras dicen que ahí se toma." },
  },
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
  "Parte del puntero del sistema; usa uno de la barbería solo si la acción es del oficio.",
  "Pon `cursor-grab` únicamente en lo que de verdad se arrastra, y `cursor-grabbing` mientras dura.",
  "Con `cursor-not-allowed`, di al lado por qué no se puede.",
  "Si un botón cubre una tarjeta, ponle `cursor-inherit` para que no tape el puntero de la tarjeta.",
];
const DONTS = [
  "No cambies la mano de los botones: guardar, cobrar y eliminar van con la de siempre.",
  "No escondas el puntero con `cursor-none` en una pantalla de trabajo.",
  "No uses el puntero para decir «cargando»: para eso están el skeleton y el estado del botón.",
  "No pegues un `url(...)` en una pantalla: un puntero nuevo entra en `src/themes/cursors.ts`.",
];

const CLASSES_CODE = `{/* Los del sistema operativo: las clases de Tailwind */}
<li className="cursor-grab active:cursor-grabbing">…</li>

{/* Los de la barbería: se nombran por lo que pasa, no por el dibujo */}
<button className="cursor-book">…</button>   {/* tijeras: agendar */}
<button className="cursor-tidy">…</button>   {/* peine: aceptar el reacomodo */}
<button className="cursor-seat">…</button>   {/* silla: elegir barbero */}
<button className="cursor-look">…</button>   {/* espejo: ver la foto */}`;

const AGENDA_CODE = `{/* La agenda ya los pone sola. Una propuesta dice qué pasa al tocarla: */}
const propuesta: ScheduleEvent = { ...cita, ghost: true, intent: "tidy" };
const hueco: ScheduleEvent = { ...espacio, ghost: true, intent: "book" };`;

const NEW_CODE = `// src/themes/cursors.ts
look: {
  hotspot: [13, 12],      // el punto que hace clic, en un dibujo de 32 × 32
  fallback: "zoom-in",    // el del sistema, por si no se puede pintar
  strokes: [ /* ink: tinta · accent: color del tema · paper: claro */ ],
}`;

const A11Y_CODE = `@media (prefers-contrast: more), (forced-colors: active) {
  :root { --cursor-book: pointer !important; /* … */ }
}`;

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
      { id: "en-uso", title: "Los del sistema que usamos", lead: "Pasa el ratón por cada tarjeta para verlo. El dibujo es una guía: cada equipo pinta el suyo.", content: <UsedCursorTiles /> },
      { id: "barberia", title: "Los de la barbería", lead: "Cuatro acciones del oficio con su herramienta. Estos sí los dibuja Vaho.", content: <BarberCursorTiles /> },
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
              "Cada zona con puntero propio también tiene nombre para el lector de pantalla y foco visible.",
              "El dibujo lleva tinta oscura y contorno claro: se lee en claro y en oscuro.",
              "El punto que hace clic cae en la punta o en el centro del dibujo, donde la persona mira.",
            ]}
            donts={[]}
          />
        ),
      },
      { id: "contraste", title: "Más contraste", lead: "Quien lo pide en su equipo se queda con los punteros de su sistema.", content: <CodeCard code={A11Y_CODE} language="css" file="src/styles/tokens.css" /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "clases", title: "En clases", lead: "Una clase por acción.", content: <CodeCard code={CLASSES_CODE} /> },
      { id: "agenda-codigo", title: "En la agenda", lead: "La rejilla y la tarjeta eligen el puntero; solo las propuestas dicen el suyo.", content: <CodeCard code={AGENDA_CODE} file="src/components/scheduling/scheduleTypes.ts" /> },
      { id: "nuevo", title: "Uno nuevo", lead: "Solo si la acción es del oficio y ninguno de los de siempre la dice.", content: <CodeCard code={NEW_CODE} file="src/themes/cursors.ts" /> },
    ],
  },
];

const AI_BRIEF =
  "Punteros en Vaho: cursor-pointer activa, cursor-grab/grabbing solo en lo que se arrastra, cursor-text escribe, cursor-ns-resize, cursor-col-resize y cursor-row-resize estiran, cursor-crosshair marca un punto, cursor-not-allowed siempre con el motivo al lado. De la barbería, solo para su acción: cursor-book (tijeras, agendar en un espacio libre), cursor-tidy (peine, aceptar un reacomodo), cursor-seat (silla, elegir barbero), cursor-look (espejo, ver una foto en grande). Botones normales nunca llevan dibujo. Los demás de CSS (wait, help, move, copy, zoom-in…) no se usan. El puntero no es la única señal. Uno nuevo entra en src/themes/cursors.ts.";

export function CursorsPage() {
  return (
    <DosDocLayout
      title="Punteros"
      lead="El puntero avisa qué va a pasar antes del clic."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="pointer" size="xs" />}>{USED_CURSOR_IDS.length} del sistema en uso</DosChip>
          <DosChip icon={<ThemaIcon name="scissors" size="xs" />}>{BARBER_CURSOR_DOCS.length} de la barbería</DosChip>
          <DosChip>{UNUSED_CURSOR_IDS.length} sin usar</DosChip>
        </>
      }
      actions={<CopyAction text={AI_BRIEF} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
