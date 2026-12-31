import * as React from "react";
import { SidePanelShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/typography";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemaIcon } from "@/icons";
import { defineEntry, definePlayground } from "../types";
import { sidePanelShellVisual } from "./visuals";

function Demo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)}>Abrir panel</Button>
      <Text variant="muted">Con sitio (1024px o más) se abre al lado y estrecha la página; sin él (celular y tablet), como una hoja que sube desde abajo.</Text>
      <SidePanelShell
        open={open}
        onOpenChange={setOpen}
        title="Martín Martínez"
        description="Jueves 1 de octubre"
        actions={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cerrar
            </Button>
            <Button onClick={() => setOpen(false)}>Ingresar</Button>
          </>
        }
      >
        <Text>La página de atrás sigue a la vista y se puede seguir usando mientras el panel está abierto.</Text>
      </SidePanelShell>
    </div>
  );
}

interface PlaygroundPanelProps {
  title: string;
  description: string;
  withLeading: boolean;
  withHeaderActions: boolean;
  withActions: boolean;
  loading: boolean;
}

/** El panel del playground: se abre con el botón y cambia con los controles. */
function PlaygroundPanel({ title, description, withLeading, withHeaderActions, withActions, loading }: PlaygroundPanelProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)}>Abrir la cita</Button>
      <Text variant="muted">Cambia los controles con el panel abierto: se ve al momento.</Text>
      <SidePanelShell
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description || undefined}
        loading={loading}
        leading={withLeading ? <Avatar><AvatarFallback className="text-xs font-semibold">JT</AvatarFallback></Avatar> : undefined}
        headerActions={withHeaderActions ? <Button variant="ghost" size="icon-sm" aria-label="Actividad de la cita"><ThemaIcon name="clock" /></Button> : undefined}
        actions={
          withActions ? (
            <>
              <Button variant="outline" onClick={() => setOpen(false)}>Cerrar</Button>
              <Button onClick={() => setOpen(false)}>Cobrar $ 38.000</Button>
            </>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-2">
          <Text>Fade bajo con Camilo, silla 2. Llegó a las 11:10.</Text>
          <Text variant="muted">Siguiente paso: cobrar al terminar.</Text>
        </div>
      </SidePanelShell>
    </div>
  );
}

export const sidePanelShellEntry = defineEntry({
  id: "side-panel-shell",
  name: "SidePanelShell",
  group: "overlays",
  description:
    "Un panel de trabajo que se abre al lado del contenido en vez de encima. Entra por la derecha y empuja la página, que se estrecha y sigue usable. Es el gesto del panel de Clipper, para tareas que se hacen mirando lo de atrás. Por ejemplo, el detalle de una cita con la agenda al lado, un cobro o un bloqueo. Tiene la misma anatomía y props que DrawerShell. Cae sola a una hoja que sube desde abajo cuando no hay sitio para dos columnas (celular y tablet). También cuando no hay shell alrededor, como en las ventanas de la reserva en línea.",
  importPath: 'import { SidePanelShell } from "@/components/overlays"',
  sourcePath: "src/components/overlays/SidePanelShell.tsx",
  status: "beta",
  tags: ["panel", "drawer", "lateral", "push", "side panel", "no modal"],
  playground: definePlayground({
    controls: {
      title: { type: "text", label: "Título", default: "Julián Torres" },
      description: { type: "text", label: "Descripción", default: "Hoy · 11:15 · Fade bajo" },
      withLeading: { type: "boolean", label: "Con avatar", default: true },
      withHeaderActions: { type: "boolean", label: "Acciones de cabecera", default: false },
      withActions: { type: "boolean", label: "Con pie", default: true },
      loading: { type: "boolean", label: "Cargando", default: false },
    },
    render: (values) => <PlaygroundPanel {...values} />,
    code: ({ title, description, withLeading, withHeaderActions, withActions, loading }) =>
      [
        "<SidePanelShell",
        "  open={open}",
        "  onOpenChange={setOpen}",
        `  title="${title}"`,
        description ? `  description="${description}"` : "",
        withLeading ? "  leading={<Avatar>…</Avatar>}" : "",
        withHeaderActions ? '  headerActions={<Button variant="ghost" size="icon-sm" aria-label="Actividad de la cita"><ThemaIcon name="clock" /></Button>}' : "",
        loading ? "  loading" : "",
        withActions ? '  actions={<><Button variant="outline">Cerrar</Button><Button>Cobrar $ 38.000</Button></>}' : "",
        ">",
        "  …",
        "</SidePanelShell>",
      ]
        .filter(Boolean)
        .join("\n"),
  }),
  examples: [
    {
      id: "basic",
      title: "Panel al lado",
      description: "Mismo uso que `DrawerShell`: estado controlado, cabecera, cuerpo y pie.",
      code: `const [open, setOpen] = React.useState(false);

<SidePanelShell
  open={open}
  onOpenChange={setOpen}
  title="Martín Martínez"
  description="Jueves 1 de octubre"
  actions={<Button onClick={() => setOpen(false)}>Ingresar</Button>}
>
  …
</SidePanelShell>`,
      render: () => <Demo />,
    },
  ],
  props: [
    { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", description: "Estado controlado del panel. Escape y la X llaman a `onOpenChange(false)`." },
    { name: "title / description", type: "string", description: "Cabecera; el título es también el nombre accesible del panel." },
    { name: "leading", type: "React.ReactNode", description: "Avatar o icono a la izquierda del título: quién o qué se abrió (el cliente de una cita, por ejemplo)." },
    { name: "headerActions", type: "React.ReactNode", description: "Botones de icono en la cabecera, antes del cierre: terciarios (`ghost`, `icon-sm`) y con su tooltip. El panel de una cita pone aquí la actividad y Clipper." },
    { name: "tabs", type: "React.ReactNode", description: "Pestañas fijas bajo el título. No bajan con el contenido: siempre se puede cambiar." },
    { name: "children", type: "React.ReactNode", description: "Cuerpo con scroll propio. Solo se monta mientras está abierto." },
    { name: "actions", type: "React.ReactNode", description: "Botones del pie, alineados a la derecha." },
    { name: "footer", type: "React.ReactNode", description: "Pie completamente personalizado; reemplaza a `actions`." },
    { name: "size", type: '"sm" … "full"', default: '"md"', description: "Solo cuenta cuando cae a `DrawerShell`; al lado el ancho es fijo (460px, o 42% de la ventana), pegado al borde y separado de la página por una línea." },
    { name: "showCloseButton", type: "boolean", default: "true", description: "Muestra la X de la cabecera." },
    { name: "disablePadding", type: "boolean", default: "false", description: "Quita el padding del cuerpo." },
    { name: "loading", type: "boolean", default: "false", description: "Mientras llega el contenido: la cabecera se queda y el cuerpo es el skeleton del panel." },
    { name: "compactAs", type: '"fit" | "full" | "page"', default: '"fit"', description: "Qué es bajo 1024 px. `fit`: hoja al alto de su contenido. `full`: hoja completa, para un formulario. `page`: pantalla con «Volver», para un detalle." },
    { name: "compactCancelLabel", type: "string", description: "Bajo 1024 px, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. El «Cancelar» del pie lleva `data-sheet-cancel` para que no salga dos veces." },
    { name: "closeDisabled", type: "boolean", default: "false", description: "Bajo 1024 px, «Cancelar» no responde: se está guardando." },
    { name: "confirmDiscard", type: "boolean", default: "false", description: "Hay algo escrito: bajo 1024 px, deslizar, tocar fuera o cancelar pregunta antes de cerrar." },
    { name: "compactBack", type: "() => void", description: "Bajo 1024 px, «Volver» de una página de dentro. Mientras está, reemplaza al cierre." },
  ],
  choose: {
    when: ["La tarea necesita ver la página de atrás: una cita con la agenda al lado."],
    instead: [
      { need: "La tarea pide toda la atención", use: "drawer-shell" },
      { need: "Son uno o dos campos", use: "modal-shell" },
    ],
    pitfalls: ["Por debajo de 1024 px, o sin el shell alrededor, se vuelve una hoja que tapa la página. Si es un detalle, usa `compactAs=\"page\"`: ocupa la pantalla, con «Volver»."],
  },
  guidelines: {
    do: ["Úsalo cuando la tarea necesita ver la página de atrás: una agenda, una lista, un tablero.", "No cierres tú el panel anterior: abrir otro lo cierra solo, en toda la app.", "Compón el cuerpo con `DrawerSection`, igual que en un drawer.", "Envuelve la acción principal en `PanelFooter`: queda fija abajo, como pie, aunque viva dentro de una página del cuerpo."],
    dont: ["No pongas dentro confirmaciones destructivas: abre un `ConfirmDialog` encima.", "No fijes anchos propios: el panel decide cuánto le quita a la página.", "No dejes el botón principal al final del cuerpo con scroll: se pierde de vista."],
  },
  visual: sidePanelShellVisual,
  related: ["drawer-shell", "drawer-section", "ai-agent-drawer", "confirm-dialog"],
});
