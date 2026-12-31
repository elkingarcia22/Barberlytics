import * as React from "react";
import { Filter } from "@/icons/glyphs/Filter";
import { Wallet } from "@/icons/glyphs/Wallet";
import { Users } from "@/icons/glyphs/Users";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { defineEntry, definePlayground } from "../types";
import { drawerShellVisual } from "./visuals";

const SIDES = ["right", "left", "top", "bottom"] as const;
const SIZES = ["sm", "md", "lg", "xl", "2xl", "3xl", "full"] as const;
type Side = (typeof SIDES)[number];
type Size = (typeof SIZES)[number];

function Field({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-[12px] font-medium text-text-secondary">
      {label}
      <Input defaultValue={defaultValue} className="h-9" />
    </label>
  );
}

function PlaygroundDemo({ side, size, showCloseButton, withActions }: { side: Side; size: Size; showCloseButton: boolean; withActions: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <DrawerShell
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Abrir drawer</Button>}
      side={side}
      size={size}
      showCloseButton={showCloseButton}
      title="Editar servicio"
      description="Los cambios se aplican al guardar."
      actions={withActions ? (<><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={() => setOpen(false)}>Guardar</Button></>) : undefined}
    >
      <div className="space-y-4">
        <Field label="Nombre" defaultValue="Corte clásico" />
        <Field label="Precio" defaultValue="$ 35.000" />
      </div>
    </DrawerShell>
  );
}

function FormDemo() {
  const [open, setOpen] = React.useState(false);
  const [saved, setSaved] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <DrawerShell
        open={open}
        onOpenChange={setOpen}
        trigger={<Button>Nuevo cliente</Button>}
        title="Nuevo cliente"
        description="Con el celular ya puede reservar."
        actions={<><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={() => { setSaved(new Date().toLocaleTimeString()); setOpen(false); }}>Crear cliente</Button></>}
      >
        <div className="space-y-4">
          <Field label="Nombre" defaultValue="Andrés Gómez" />
          <Field label="Celular" defaultValue="300 123 4567" />
          <Field label="Barbero" defaultValue="Mateo Vargas" />
        </div>
      </DrawerShell>
      {saved && <p className="text-[12px] text-text-muted">Cliente creado a las {saved}</p>}
    </div>
  );
}

function SectionsDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <DrawerShell
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="outline">Ver detalle</Button>}
      size="lg"
      title="Comisión de Mateo"
      description="Semana del 9 al 15 de diciembre"
      className="bg-surface-subtle"
      actions={<Button onClick={() => setOpen(false)}>Cerrar</Button>}
    >
      <div className="space-y-3">
        <DrawerSection icon={Wallet} tone="brand" title="Lo que gana" hint="El 40 % de lo que cobra.">
          <p className="text-[13px] text-text-secondary">$ 1.240.000 esta semana.</p>
        </DrawerSection>
        <DrawerSection icon={Users} tone="neutral" title="Clientes" hint="A quién atendió." badge="31">
          <p className="text-[13px] text-text-secondary">9 nuevos y 22 que volvieron.</p>
        </DrawerSection>
      </div>
    </DrawerShell>
  );
}

function BottomDemo() {
  const [open, setOpen] = React.useState(false);
  const [sort, setSort] = React.useState("Más recientes");
  const options = ["Más recientes", "Alfabético", "Los que más gastan"];
  return (
    <div className="flex flex-col items-center gap-3">
      <DrawerShell open={open} onOpenChange={setOpen} trigger={<Button variant="outline"><Filter /> Ordenar: {sort}</Button>} side="bottom" title="Ordenar por">
        <ul className="space-y-1">
          {options.map((option) => (
            <li key={option}>
              <button type="button" onClick={() => { setSort(option); setOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] text-text-primary hover:bg-accent">
                {option}
                {option === sort && <span className="text-[11px] font-semibold text-primary">Actual</span>}
              </button>
            </li>
          ))}
        </ul>
      </DrawerShell>
    </div>
  );
}

export const drawerShellEntry = defineEntry({
  id: "drawer-shell",
  name: "DrawerShell",
  group: "overlays",
  description:
    "El panel lateral del producto sobre `Sheet`: cabecera con título, cuerpo con scroll propio y pie con acciones, en once tamaños y desde cualquier lado. Admite modo no modal y recorte del velo para convivir con paneles externos como el de Clipper.",
  importPath: 'import { DrawerShell } from "@/components/overlays"',
  sourcePath: "src/components/overlays/DrawerShell.tsx",
  status: "stable",
  tags: ["radix-dialog", "sheet", "controlled"],
  playground: definePlayground({
    controls: {
      side: { type: "select", options: SIDES, default: "right" },
      size: { type: "select", options: SIZES, default: "md" },
      showCloseButton: { type: "boolean", label: "Botón cerrar", default: true },
      withActions: { type: "boolean", label: "Con acciones", default: true },
    },
    render: ({ side, size, showCloseButton, withActions }) => <PlaygroundDemo side={side as Side} size={size as Size} showCloseButton={showCloseButton} withActions={withActions} />,
    code: ({ side, size, showCloseButton, withActions }) => {
      const attrs = [
        "open={open}",
        "onOpenChange={setOpen}",
        "trigger={<Button>Abrir drawer</Button>}",
        side !== "right" ? `side="${side}"` : "",
        size !== "md" ? `size="${size}"` : "",
        !showCloseButton ? "showCloseButton={false}" : "",
        'title="Editar servicio"',
        'description="Los cambios se aplican al guardar."',
        withActions ? "actions={<><Button variant=\"outline\" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}" : "",
      ].filter(Boolean);
      return `const [open, setOpen] = React.useState(false);\n\n<DrawerShell\n  ${attrs.join("\n  ")}\n>\n  <form>…</form>\n</DrawerShell>`;
    },
  }),
  examples: [
    {
      id: "form",
      title: "Formulario con acciones",
      description: "`actions` va al pie con fondo atenuado; ambos botones cierran desde el estado del padre.",
      code: `const [open, setOpen] = React.useState(false);

<DrawerShell
  open={open}
  onOpenChange={setOpen}
  trigger={<Button>Nuevo cliente</Button>}
  title="Nuevo cliente"
  description="Con el celular ya puede reservar."
  actions={<>
    <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
    <Button onClick={() => { create(); setOpen(false); }}>Crear cliente</Button>
  </>}
>
  <Field label="Nombre" />
  <Field label="Responsable" />
</DrawerShell>`,
      render: () => <FormDemo />,
    },
    {
      id: "sections",
      title: "Con DrawerSection",
      description: "Un drawer de detalle: fondo sutil y tarjetas apiladas, cada una con su tono.",
      code: `<DrawerShell open={open} onOpenChange={setOpen} trigger={<Button variant="outline">Ver detalle</Button>} size="lg" title="…" className="bg-surface-subtle">
  <div className="space-y-3">
    <DrawerSection icon={Wallet} tone="brand" title="Lo que gana" hint="…">…</DrawerSection>
    <DrawerSection icon={Users} tone="neutral" title="Equipo" hint="…" badge="3">…</DrawerSection>
  </div>
</DrawerShell>`,
      render: () => <SectionsDemo />,
    },
    {
      id: "bottom",
      title: "Hoja inferior",
      description: "`side=\"bottom\"` para una lista corta de opciones en móvil; elegir una cierra la hoja.",
      code: `<DrawerShell open={open} onOpenChange={setOpen} trigger={<Button variant="outline"><Filter /> Ordenar</Button>} side="bottom" title="Ordenar por">
  {options.map((option) => (
    <button onClick={() => { setSort(option); setOpen(false); }}>{option}</button>
  ))}
</DrawerShell>`,
      render: () => <BottomDemo />,
    },
  ],
  props: [
    { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", description: "Estado controlado del panel." },
    { name: "trigger", type: "React.ReactNode", description: "Elemento que abre el drawer (`asChild`)." },
    { name: "title / description", type: "string", description: "Cabecera con borde inferior; si ambos faltan, no se pinta." },
    { name: "leading", type: "React.ReactNode", description: "Avatar o icono a la izquierda del título: quién o qué se abrió (el cliente de una cita, por ejemplo)." },
    { name: "headerActions", type: "React.ReactNode", description: "Botones de icono en la cabecera, antes del cierre: solo navegación o vistas del propio panel (anterior / siguiente, la actividad de una cita). Son terciarios (`ghost`, `icon-sm`) y llevan su tooltip. Las acciones sobre lo abierto van en el pie." },
    { name: "tabs", type: "React.ReactNode", description: "Pestañas fijas bajo el título. No bajan con el contenido: siempre se puede cambiar." },
    { name: "children", type: "React.ReactNode", description: "Cuerpo con scroll propio y `scrollbar-gutter: stable`." },
    { name: "actions", type: "React.ReactNode", description: "Botones del pie, en un `SheetFooter` con borde superior." },
    { name: "footer", type: "React.ReactNode", description: "Pie completamente personalizado; reemplaza a `actions`." },
    { name: "side", type: '"left" | "right" | "top" | "bottom"', default: '"right"', description: "Lado desde el que entra." },
    { name: "size", type: '"sm" … "7xl" | "full"', default: '"md"', description: "Ancho máximo en `sm+` (de 384px a 1280px o completo). No aplica a top/bottom." },
    { name: "showCloseButton", type: "boolean", default: "true", description: "Muestra la X en la esquina." },
    { name: "disablePadding / disableScrollbarGutter", type: "boolean", default: "false", description: "Quitan el padding del cuerpo o la reserva de la barra de scroll." },
    { name: "modal", type: "boolean", default: "true", description: "En `false` el fondo sigue vivo (para convivir con un panel externo); el velo se sigue dibujando." },
    { name: "overlayClassName / overlayStyle", type: "string / CSSProperties", description: "Recortan o animan el velo." },
    { name: "contentStyle", type: "CSSProperties", description: "Estilo en línea del cajón, para sincronizar su movimiento con otro panel." },
    { name: "onInteractOutside", type: "(e: Event) => void", description: "Intercepta el clic fuera; llama a `e.preventDefault()` para no cerrar." },
    { name: "loading", type: "boolean", default: "false", description: "Mientras llega el contenido: la cabecera se queda y el cuerpo es el skeleton del panel." },
    { name: "onOpenAutoFocus", type: "(e: Event) => void", description: "Dónde cae el foco al abrir. Cancélalo si lo primero es un buscador: en un celular sube el teclado y tapa la lista." },
    { name: "compactAs", type: '"fit" | "full" | "page"', default: '"fit"', description: "Qué es bajo 1024 px. `fit`: hoja al alto de su contenido. `full`: hoja completa, para un formulario. `page`: pantalla con «Volver», para un detalle." },
    { name: "compactCancelLabel", type: "string", description: "Bajo 1024 px, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. El «Cancelar» del pie lleva `data-sheet-cancel` para que no salga dos veces." },
    { name: "closeDisabled", type: "boolean", default: "false", description: "Bajo 1024 px, «Cancelar» no responde: se está guardando." },
    { name: "confirmDiscard", type: "boolean", default: "false", description: "Hay algo escrito: bajo 1024 px, deslizar, tocar fuera o cancelar pregunta antes de cerrar." },
    { name: "compactBack", type: "() => void", description: "Bajo 1024 px, «Volver» de una página de dentro. Mientras está, reemplaza al cierre." },
  ],
  choose: {
    when: ["Se crea o edita un registro, o se mira su detalle, sin salir de la pantalla."],
    instead: [
      { need: "Son uno o dos campos", use: "modal-shell" },
      { need: "Hay que seguir viendo y usando lo de atrás", use: "side-panel-shell" },
      { need: "Se revisan varios registros seguidos", use: "record-modal" },
      { need: "Explica una cifra o una gráfica", use: "detail-drawer" },
      { need: "Es una confirmación", use: "confirm-dialog" },
    ],
    pitfalls: ["Bajo 1024 px es una hoja. Di con `compactAs` qué es: `full` si se llena, `page` si solo se mira. Las dos primeras suben; `page` y las páginas de `compactBack` entran de lado.", "Bajo 1024 px, otro cajón abierto desde este lo reemplaza, entra de lado y trae «Volver». Solo el menú sale encima: dura un toque.", "El «atrás» del teléfono cierra la ventana de encima, con la pregunta de `confirmDiscard` si hay algo escrito. Con `compactBack` vuelve un paso; con `closeDisabled` no cierra. Ya viene puesto: no agregues entradas al historial.", "Al abrir, el foco va a lo primero enfocable: si es un buscador, en el celular sube el teclado. Se cambia con `onOpenAutoFocus`.", "Dentro de un marco (la reserva, un widget) se abre en la ventana si no lo envuelves en `PortalContainerProvider`."],
  },
  guidelines: {
    do: ["En el teléfono, un solo botón principal en una línea. Si el texto no cabe, acórtalo.", "En el teléfono, un aviso va en el cuerpo, no entre los botones del pie.", "En una lista dentro de la hoja, el nombre se lleva el ancho. La cifra baja a la segunda línea; editar y borrar van en el «⋮».", "Al formulario ponle `compactCancelLabel` y `confirmDiscard`: «Cancelar» queda arriba a la derecha y no se pierde lo escrito.", "Compón el cuerpo con `DrawerSection` para que todos los paneles se lean igual.", "Las acciones van en el pie, en una fila alineada a la derecha. Primero el «⋮» con lo demás, luego las secundarias como `outline` y la primaria al final.", "El cierre es un botón secundario (`secondary`, `icon-sm`) y lo pone el drawer: no lo cambies.", "Usa `lg` o más solo para vistas de detalle con varias columnas."],
    dont: ["No apagues `modal` salvo para convivir con un panel fuera del portal.", "No pongas un menú de acciones («⋮») en la cabecera: la cabecera es quién o qué se abrió, y navegación (anterior / siguiente) si hace falta."],
  },
  visual: drawerShellVisual,
  related: ["sheet", "drawer-section", "modal-shell", "confirm-dialog"],
});
