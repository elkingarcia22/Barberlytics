import * as React from "react";
import { toast } from "sonner";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Field } from "@/components/forms/Field";
import { ConfirmDialog } from "@/components/overlays/ConfirmDialog";
import { DrawerShell } from "@/components/overlays/DrawerShell";
import { ModalShell } from "@/components/overlays/ModalShell";
import { SegmentedControl } from "@/components/selection";
import { CodeBlock } from "../../../components/CodeBlock";
import { VisualStage } from "../../../components/EntryVisuals";

/**
 * Las piezas de verdad, abiertas desde una escena de la barbería: el drawer con la ficha de un
 * cliente, el modal corto, la ventana de alerta con confirmación escrita y el toast que cierra.
 */

const DRAWER_CODE = `<DrawerShell
  trigger={<Button variant="outline">Abrir ficha</Button>}
  title="Andrés Gómez"
  description="Cliente desde marzo · 14 visitas"
  size="lg"
  actions={<><Button variant="outline">Reagendar</Button><Button>Nueva cita</Button></>}
>
  <Tabs defaultValue="resumen">…</Tabs>
</DrawerShell>`;

const MODAL_CODE = `<ModalShell
  trigger={<Button>Nueva etiqueta</Button>}
  title="Nueva etiqueta"
  description="Se aplica a los 3 clientes seleccionados."
  size="sm"
  actions={<><Button variant="outline">Cancelar</Button><Button>Crear</Button></>}
>
  <Field label="Nombre"><Input placeholder="Frecuente" /></Field>
</ModalShell>`;

const CONFIRM_CODE = `<ConfirmDialog
  trigger={<Button variant="destructive">Eliminar servicio</Button>}
  title="¿Eliminar «Corte clásico»?"
  description="Deja de aparecer en la agenda y en la reserva en línea. No se puede deshacer."
  variant="destructive"
  confirmLabel="Eliminar"
  confirmationText="Corte clásico"
  onConfirm={() => toast.success("Servicio eliminado")}
/>`;

const TOAST_CODE = `toast.success("Recordatorio enviado", {
  description: "Carlos Rojas · SMS · mañana 10:30",
});`;

function DrawerDemo() {
  return (
    <DrawerShell
      trigger={
        <Button variant="outline">
          <ThemaIcon name="users" />
          Abrir ficha de Andrés
        </Button>
      }
      title="Andrés Gómez"
      description="Cliente desde marzo · 14 visitas"
      size="lg"
      actions={
        <>
          <Button variant="outline">Reagendar</Button>
          <Button>Nueva cita</Button>
        </>
      }
    >
      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="visitas">Visitas</TabsTrigger>
        </TabsList>
        <TabsContent value="resumen" className="mt-4 text-sm leading-relaxed text-text-secondary">
          Viene cada tres semanas con Mateo Ruiz. Su servicio de siempre es el corte clásico ($30.000).
        </TabsContent>
        <TabsContent value="visitas" className="mt-4 text-sm leading-relaxed text-text-secondary">
          Última visita: corte clásico + barba, $45.000, con Mateo Ruiz.
        </TabsContent>
      </Tabs>
    </DrawerShell>
  );
}

function ModalDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <ModalShell
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <ThemaIcon name="plus" />
          Nueva etiqueta
        </Button>
      }
      title="Nueva etiqueta"
      description="Se aplica a los 3 clientes seleccionados."
      size="sm"
      actions={
        <>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              setOpen(false);
              toast.success("Etiqueta creada");
            }}
          >
            Crear
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nombre" required>
          <Input placeholder="Frecuente" />
        </Field>
        <Field label="Descripción" description="Opcional. La ve todo el equipo.">
          <Textarea rows={2} />
        </Field>
      </div>
    </ModalShell>
  );
}

function ConfirmDemo() {
  return (
    <ConfirmDialog
      trigger={
        <Button variant="destructive">
          <ThemaIcon name="close" />
          Eliminar servicio
        </Button>
      }
      title="¿Eliminar «Corte clásico»?"
      description="Deja de aparecer en la agenda y en la reserva en línea. No se puede deshacer."
      variant="destructive"
      confirmLabel="Eliminar"
      confirmationText="Corte clásico"
      onConfirm={() => toast.success("Servicio eliminado")}
    />
  );
}

function ToastDemo() {
  return (
    <Button variant="outline" onClick={() => toast.success("Recordatorio enviado", { description: "Carlos Rojas · SMS · mañana 10:30" })}>
      <ThemaIcon name="send" />
      Enviar recordatorio
    </Button>
  );
}

const DEMOS = {
  drawer: { label: "Drawer", hint: "Esc, clic afuera o la X lo cierran. El principal, a la derecha del pie.", code: DRAWER_CODE, render: () => <DrawerDemo /> },
  modal: { label: "Modal", hint: "Chico (384 px) para una pregunta; mediano (448 px) para dos o tres campos.", code: MODAL_CODE, render: () => <ModalDemo /> },
  alerta: { label: "Alerta", hint: "Sin X ni clic afuera. Para confirmar, escribe «Corte clásico».", code: CONFIRM_CODE, render: () => <ConfirmDemo /> },
  toast: { label: "Toast", hint: "Después de una acción con éxito, un toast; no otra ventana.", code: TOAST_CODE, render: () => <ToastDemo /> },
} as const;

type DemoId = keyof typeof DEMOS;

const DEMO_OPTIONS = (Object.keys(DEMOS) as DemoId[]).map((value) => ({ value, label: DEMOS[value].label }));

export function OverlayDemos() {
  const [id, setId] = React.useState<DemoId>("drawer");
  const demo = DEMOS[id];
  return (
    <div className="space-y-4">
      <SegmentedControl options={DEMO_OPTIONS} value={id} onChange={(value) => setId(value as DemoId)} ariaLabel="Pieza" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <VisualStage className="min-h-[240px]">
          <div key={id} className="dos-rise pb-8">
            {demo.render()}
          </div>
          <span className="absolute bottom-4 left-5 right-5 font-mono text-[11px] text-text-muted">{demo.hint}</span>
        </VisualStage>
        <CodeBlock code={demo.code} language="tsx" />
      </div>
    </div>
  );
}
