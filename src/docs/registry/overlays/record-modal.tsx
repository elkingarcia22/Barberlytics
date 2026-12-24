import * as React from "react";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { RecordModal } from "@/components/overlays";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { recordModalVisual } from "./visuals";

interface Person {
  id: string;
  name: string;
  phone: string;
  branch: string;
  visits: number;
}

const PEOPLE: readonly Person[] = [
  { id: "p1", name: "Santiago Pérez", phone: "300 123 4567", branch: "Sede Centro", visits: 7 },
  { id: "p2", name: "Mateo Rojas", phone: "311 222 3344", branch: "Sede Norte", visits: 12 },
  { id: "p3", name: "Andrés Gómez", phone: "320 555 1020", branch: "Sede Centro", visits: 3 },
  { id: "p4", name: "Julián Torres", phone: "301 555 0199", branch: "Sede Norte", visits: 25 },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function PeopleDemo({ withActions = true }: { withActions?: boolean }) {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const person = PEOPLE.find((item) => item.id === openId);
  return (
    <div className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
      {PEOPLE.map((item) => (
        <button key={item.id} type="button" onClick={() => setOpenId(item.id)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
          <span className="font-medium text-text-primary">{item.name}</span>
          <span className="text-xs text-text-muted">{item.branch}</span>
        </button>
      ))}
      <RecordModal
        ids={PEOPLE.map((item) => item.id)}
        openId={openId}
        onOpenChange={setOpenId}
        title={person?.name ?? "Cargando…"}
        titleLeading={
          person && (
            <Avatar className="size-10">
              <AvatarFallback>{initials(person.name)}</AvatarFallback>
            </Avatar>
          )
        }
        description={person ? `${person.phone} · ${person.branch}` : undefined}
        prevLabel="Cliente anterior"
        nextLabel="Cliente siguiente"
        actions={
          withActions ? (
            <>
              <Button variant="outline" size="sm">
                <MessageCircle /> Escribir
              </Button>
              <Button size="sm">
                <CalendarPlus /> Agendar cita
              </Button>
            </>
          ) : undefined
        }
      >
        {person && (
          <div className="space-y-3">
            <Badge variant="secondary">Visitas: {person.visits}</Badge>
            <p className="text-sm text-text-secondary">Aquí va la ficha completa: pestañas, visitas, notas. El cuerpo hace scroll y la cabecera se queda.</p>
          </div>
        )}
      </RecordModal>
    </div>
  );
}

export const recordModalEntry = defineEntry({
  id: "record-modal",
  name: "RecordModal",
  group: "overlays",
  description:
    "La ficha completa de un registro en un modal a pantalla completa, sobre su lista: se abre al hacer clic en una fila y se pasa al anterior o al siguiente con las flechas de la cabecera o con ← → del teclado, sin volver a la lista. Cabecera fija con avatar, nombre, acciones, «3 de 40» y la X; cuerpo con scroll. Si la pantalla usa la barra flotante, la barra se ancla abajo del modal.",
  importPath: 'import { RecordModal } from "@/components/overlays"',
  sourcePath: "src/components/overlays/RecordModal.tsx",
  status: "stable",
  tags: ["radix-dialog", "controlled", "keyboard", "full-screen"],
  playground: definePlayground({
    controls: {
      withActions: { type: "boolean", label: "Acciones en la cabecera", default: true },
    },
    render: ({ withActions }) => <PeopleDemo withActions={withActions} />,
    code: ({ withActions }) => `const [openId, setOpenId] = React.useState<string | null>(null); // mejor en la URL (?ver=)
const person = people.find((p) => p.id === openId);

<RecordModal
  ids={rows.map((row) => row.id)}      // en el orden en que se ve la lista
  openId={openId}
  onOpenChange={setOpenId}
  title={person?.name ?? "Cargando…"}
  titleLeading={person && <Avatar …/>}
  description={person && \`\${person.phone} · \${person.branch}\`}
  prevLabel="Cliente anterior"
  nextLabel="Cliente siguiente"${withActions ? `
  actions={<>
    <Button variant="outline" size="sm"><MessageCircle /> Escribir</Button>
    <Button size="sm"><CalendarPlus /> Agendar cita</Button>
  </>}` : ""}
>
  <ClientProfile id={openId} />
</RecordModal>`,
  }),
  examples: [
    {
      id: "rail",
      title: "Con la barra flotante",
      description:
        "Si la persona prefiere las acciones en la barra flotante (`useActionsPlacement()` = `rail`), no pases `actions`: pon la `ShellRailSlot` dentro del cuerpo y se ancla abajo del modal, no detrás del velo. Así se arma una ficha completa sobre una lista.",
      code: `const [placement] = useActionsPlacement();

<RecordModal ids={ids} openId={openId} onOpenChange={setOpenId} title={client.name}
  actions={placement === "inline" ? <ScreenHeaderActions actions={actions} moreLabel="Más" /> : undefined}
>
  <ClientProfile client={client} />
  {placement === "rail" && (
    <ShellRailSlot>
      <DataListActionRail actions={actions} selectedCount={0} onClearSelection={() => undefined} />
    </ShellRailSlot>
  )}
</RecordModal>`,
      render: () => <PeopleDemo withActions={false} />,
    },
  ],
  props: [
    { name: "ids", type: "readonly string[]", description: "Los registros en el orden en que se ven en la lista, con sus filtros y su orden: las flechas los recorren." },
    { name: "openId / onOpenChange", type: "string | null / (id: string | null) => void", description: "El registro abierto; `null` cierra. Guárdalo en la URL (p. ej. `?ver=`) para que el enlace abra la misma ficha." },
    { name: "title", type: "string", description: "Nombre del registro; mientras carga, «Cargando…»." },
    { name: "titleLeading", type: "ReactNode", description: "Antes del título: avatar o icono." },
    { name: "description", type: "string", description: "Una línea bajo el título: contacto, sucursal, rol." },
    { name: "actions", type: "ReactNode", description: "Botones de la cabecera, a la izquierda de las flechas. Sin envoltorio: la cabecera ya los separa." },
    { name: "prevLabel / nextLabel", type: "string", default: '"Anterior" / "Siguiente"', description: "Nombre accesible de las flechas, con el sustantivo del registro: «Cliente anterior»." },
    { name: "children", type: "ReactNode", description: "La ficha completa." },
  ],
  choose: {
    when: ["Se abre la ficha completa desde su lista y se van a revisar varias seguidas."],
    instead: [
      { need: "Es crear o editar algo corto", use: "drawer-shell" },
      { need: "Hay que ver la lista mientras tanto", use: "side-panel-shell" },
    ],
    pitfalls: ["Las flechas siguen `ids`: pásalos filtrados y ordenados como se ven, o saltará a registros que no están en pantalla.", "Bajo 1024 px es una pantalla: «Volver» y el «atrás» del teléfono regresan a la lista."],
  },
  guidelines: {
    do: [
      "Úsalo para abrir la ficha completa de un registro desde su lista cuando la persona va a revisar varios seguidos (clientes, barberos, ausencias).",
      "Pon la ficha misma como `children`: la misma que en su página propia, para no tener dos versiones.",
      "Respeta la preferencia de acciones: barra flotante (`ShellRailSlot` en el cuerpo) o cabecera (`actions`).",
    ],
    dont: [
      "No pongas las flechas tú: ya vienen con el teclado, el «3 de 40» y los estados deshabilitados.",
      "No abras otro modal encima; un `ConfirmDialog` sí.",
    ],
  },
  visual: recordModalVisual,
  related: ["modal-shell", "drawer-shell", "data-list-block", "action-rail-shell"],
});
