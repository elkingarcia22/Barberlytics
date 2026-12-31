import * as React from "react";
import { Archive } from "@/icons/glyphs/Archive";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { ConfirmDialog } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { confirmDialogRecipe } from "../recipes/actionRecipes";
import { confirmDialogVisual } from "./visuals";

const VARIANTS = ["default", "warning", "destructive"] as const;
type Variant = (typeof VARIANTS)[number];
const FAKE_LATENCY_MS = 1200;

function PlaygroundDemo({ variant, typed, secondary }: { variant: Variant; typed: boolean; secondary: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const isDestructive = variant === "destructive";
  return (
    <div className="flex flex-col items-center gap-3">
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant={isDestructive ? "destructive" : "default"}>{isDestructive ? "Borrar servicio" : "Enviar recordatorio"}</Button>}
        variant={variant}
        title={isDestructive ? "¿Borrar el servicio?" : "¿Enviar el recordatorio?"}
        description={isDestructive ? "Sale del catálogo y de la reserva. No se puede deshacer." : "Le llega a Andrés por SMS."}
        confirmLabel={isDestructive ? "Borrar" : "Enviar"}
        confirmationText={typed ? "BORRAR" : undefined}
        secondaryLabel={secondary ? "Guardar borrador" : undefined}
        onSecondary={secondary ? () => { setResult("Guardado como borrador"); setOpen(false); } : undefined}
        onConfirm={() => { setResult(isDestructive ? "Servicio borrado" : "Recordatorio enviado"); setOpen(false); }}
        onCancel={() => setResult("Cancelado")}
      />
      {result && <p className="text-[12px] text-text-muted">Último resultado: {result}</p>}
    </div>
  );
}

function AsyncDemo() {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [archived, setArchived] = React.useState(false);
  const confirm = () => {
    setLoading(true);
    window.setTimeout(() => { setLoading(false); setOpen(false); setArchived(true); }, FAKE_LATENCY_MS);
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => { if (!loading) setOpen(next); }}
        trigger={<Button variant="outline" disabled={archived}><Archive /> {archived ? "Archivada" : "Archivar campaña"}</Button>}
        title="¿Archivar la campaña?"
        description="Deja de salir en la lista activa. Puedes restaurarla desde el historial."
        confirmLabel="Archivar"
        loading={loading}
        onConfirm={confirm}
      />
      {archived && <Button variant="link" size="xs" onClick={() => setArchived(false)}>Restaurar</Button>}
    </div>
  );
}

function TypedDemo() {
  const [open, setOpen] = React.useState(false);
  const [deleted, setDeleted] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="destructive" disabled={deleted}><Trash2 /> {deleted ? "Sucursal borrada" : "Borrar sucursal"}</Button>}
        variant="destructive"
        title="¿Borrar la Sucursal Norte?"
        description="Se borran su horario y sus 3 sillas. No se puede deshacer."
        confirmationText="Sucursal Norte"
        confirmLabel="Borrar sucursal"
        onConfirm={() => { setDeleted(true); setOpen(false); }}
      />
      {deleted && <Button variant="link" size="xs" onClick={() => setDeleted(false)}>Reiniciar demo</Button>}
    </div>
  );
}

function UnsavedDemo() {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState("Editando…");
  return (
    <div className="flex flex-col items-center gap-3">
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="outline">Salir del editor</Button>}
        variant="warning"
        title="Tienes cambios sin guardar"
        description="Si sales ahora, perderás lo editado en los últimos minutos."
        cancelLabel="Seguir aquí"
        secondaryLabel="Salir sin guardar"
        secondaryVariant="destructive"
        onSecondary={() => { setStatus("Cambios descartados"); setOpen(false); }}
        confirmLabel="Guardar y salir"
        onConfirm={() => { setStatus("Guardado"); setOpen(false); }}
      />
      <p className="text-[12px] text-text-muted">Estado: {status}</p>
    </div>
  );
}

export const confirmDialogEntry = defineEntry({
  id: "confirm-dialog",
  name: "ConfirmDialog",
  group: "overlays",
  description:
    "El diálogo de confirmación del sistema sobre `AlertDialog`: título, aviso, cancelar y confirmar, con variante destructiva y estado de carga. Suma un tercer botón opcional y una confirmación escrita para acciones irreversibles. En modo controlado no se cierra solo: la pantalla que lo usa pone `open` en false cuando la operación termina.",
  importPath: 'import { ConfirmDialog } from "@/components/overlays"',
  sourcePath: "src/components/overlays/ConfirmDialog.tsx",
  status: "stable",
  tags: ["radix-alert-dialog", "controlled", "async"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", options: VARIANTS, default: "destructive" },
      typed: { type: "boolean", label: "Confirmación escrita", default: false },
      secondary: { type: "boolean", label: "Tercer botón", default: false },
    },
    render: ({ variant, typed, secondary }) => <PlaygroundDemo variant={variant as Variant} typed={typed} secondary={secondary} />,
    code: ({ variant, typed, secondary }) => {
      const isDestructive = variant === "destructive";
      const attrs = [
        "open={open}",
        "onOpenChange={setOpen}",
        `trigger={<Button${isDestructive ? ' variant="destructive"' : ""}>${isDestructive ? "Borrar servicio" : "Enviar recordatorio"}</Button>}`,
        variant !== "default" ? `variant="${variant}"` : "",
        `title="${isDestructive ? "¿Borrar el servicio?" : "¿Enviar el recordatorio?"}"`,
        `description="${isDestructive ? "Sale del catálogo y de la reserva." : "Le llega a Andrés por SMS."}"`,
        `confirmLabel="${isDestructive ? "Borrar" : "Enviar"}"`,
        typed ? 'confirmationText="BORRAR"' : "",
        secondary ? 'secondaryLabel="Guardar borrador"' : "",
        secondary ? "onSecondary={() => { saveDraft(); setOpen(false); }}" : "",
        "onConfirm={() => { run(); setOpen(false); }}",
      ].filter(Boolean);
      return `const [open, setOpen] = React.useState(false);\n\n<ConfirmDialog\n  ${attrs.join("\n  ")}\n/>`;
    },
  }),
  examples: [
    {
      id: "async",
      title: "Con carga asíncrona",
      description: "`loading` bloquea los botones y muestra el spinner; el diálogo se cierra cuando el consumidor lo decide.",
      code: `const [open, setOpen] = React.useState(false);
const [loading, setLoading] = React.useState(false);

<ConfirmDialog
  open={open}
  onOpenChange={(next) => { if (!loading) setOpen(next); }}
  trigger={<Button variant="outline"><Archive /> Archivar campaña</Button>}
  title="¿Archivar la campaña?"
  description="Deja de salir en la lista activa."
  confirmLabel="Archivar"
  loading={loading}
  onConfirm={async () => {
    setLoading(true);
    await archive();
    setLoading(false);
    setOpen(false);
  }}
/>`,
      render: () => <AsyncDemo />,
    },
    {
      id: "typed",
      title: "Confirmación escrita",
      description: "Con `confirmationText` el botón queda deshabilitado hasta que se escribe el texto exacto. Para borrados con nombre.",
      code: `<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  trigger={<Button variant="destructive"><Trash2 /> Borrar sucursal</Button>}
  variant="destructive"
  title="¿Borrar la Sucursal Norte?"
  description="Se borran su horario y sus 3 sillas."
  confirmationText="Sucursal Norte"
  confirmLabel="Borrar sucursal"
  onConfirm={() => { remove(); setOpen(false); }}
/>`,
      render: () => <TypedDemo />,
    },
    {
      id: "three-buttons",
      title: "Tres botones",
      description: "El tercer botón va entre cancelar y confirmar; aquí una salida destructiva junto a un «Guardar y salir» primario.",
      code: `<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  trigger={<Button variant="outline">Salir del editor</Button>}
  variant="warning"
  title="Tienes cambios sin guardar"
  cancelLabel="Seguir aquí"
  secondaryLabel="Salir sin guardar"
  secondaryVariant="destructive"
  onSecondary={() => { discard(); setOpen(false); }}
  confirmLabel="Guardar y salir"
  onConfirm={() => { save(); setOpen(false); }}
/>`,
      render: () => <UnsavedDemo />,
    },
  ],
  recipes: [confirmDialogRecipe],
  props: [
    { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", description: "Estado controlado. Recomendado siempre: el diálogo no se cierra solo tras `onConfirm`." },
    { name: "trigger", type: "React.ReactNode", description: "Elemento que abre el diálogo; se envuelve con `asChild`." },
    { name: "title", type: "string", description: "Pregunta o acción a confirmar." },
    { name: "description", type: "string", description: "Consecuencia de la acción, en una frase." },
    { name: "variant", type: '"default" | "warning" | "destructive"', default: '"default"', description: "`destructive` pinta el título y el botón de confirmar en rojo." },
    { name: "confirmLabel / cancelLabel", type: "string", default: '"Confirmar" / "Cancelar"', description: "Textos de los botones." },
    { name: "confirmationText", type: "string", description: "Si se indica, hay que escribirlo exactamente para habilitar confirmar." },
    { name: "onConfirm / onCancel", type: "() => void", description: "Callbacks de cada botón. `onConfirm` evita el cierre automático." },
    { name: "loading", type: "boolean", default: "false", description: "Muestra el spinner en confirmar y bloquea todos los botones." },
    { name: "disabled", type: "boolean", default: "false", description: "Bloquea los botones sin spinner." },
    { name: "secondaryLabel / secondaryVariant / onSecondary", type: 'string / "default" | "destructive" | "outline" / () => void', description: "Tercer botón entre cancelar y confirmar." },
    { name: "className", type: "string", description: "Clases para el contenido del diálogo." },
  ],
  choose: {
    when: ["La acción no se puede deshacer o afecta a otros, y hay que decidir antes."],
    instead: [
      { need: "Se puede deshacer: hazlo y ofrece «Deshacer»", use: "thema-toaster" },
      { need: "Solo informa", use: "alert" },
      { need: "Hay que llenar algo", use: "modal-shell" },
    ],
    pitfalls: ["En el teléfono, si se abre desde una hoja, la pregunta sale en el pie de esa hoja y no como otra ventana encima. No hay que pedirlo.", "En el teléfono, los dos botones van iguales y en una línea. Se apilan si un texto no cabe: deja el verbo y quita el resto.", "En modo controlado no se cierra solo: pon `open` en false cuando la operación termine."],
  },
  guidelines: {
    do: ["Nombra la acción en el botón («Borrar», «Archivar»), nunca «Aceptar».", "Usa `confirmationText` solo para borrados irreversibles con nombre propio."],
  },
  visual: confirmDialogVisual,
  related: ["alert-dialog", "modal-shell", "drawer-shell", "button"],
});
