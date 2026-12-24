import * as React from "react";
import { toast } from "sonner";
import { Bell } from "@/icons/glyphs/Bell";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { themaToasterVisual } from "./visuals";

const KINDS = ["default", "success", "info", "warning", "error", "loading"] as const;
type ToastKind = (typeof KINDS)[number];

function fire(kind: ToastKind, title: string, description?: string) {
  const options = description ? { description } : undefined;
  if (kind === "default") return toast(title, options);
  return toast[kind](title, options);
}

function LoadingToastDemo() {
  const [toastId, setToastId] = React.useState<string | number | null>(null);
  const start = () => setToastId(toast.loading("Exportando la nómina…", { description: "Puede tardar unos segundos." }));
  const finish = () => {
    if (toastId === null) return;
    toast.success("Nómina lista", { id: toastId, description: "Se descargó nomina-diciembre.xlsx" });
    setToastId(null);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={start} disabled={toastId !== null}>
        Iniciar exportación
      </Button>
      <Button onClick={finish} disabled={toastId === null}>
        Marcar como lista
      </Button>
    </div>
  );
}

export const themaToasterEntry = defineEntry({
  id: "thema-toaster",
  name: "ThemaToaster",
  group: "feedback",
  description:
    "El contenedor de toasts de Sonner con los ajustes Vaho: apilados arriba a la derecha, por debajo del header, sin colores saturados y con botón de cierre. Se monta una sola vez a nivel de app (esta documentación ya lo hace); desde cualquier pantalla solo se llama a `toast()` de `sonner`.",
  importPath: 'import { ThemaToaster } from "@/components/feedback/ThemaToaster"',
  sourcePath: "src/components/feedback/ThemaToaster.tsx",
  status: "stable",
  tags: ["sonner", "app-level"],
  playground: definePlayground({
    controls: {
      kind: { type: "select", label: "Tipo", options: KINDS, default: "success" },
      title: { type: "text", default: "Cita agendada" },
      description: { type: "text", default: "Carlos Rojas · mañana a las 10:30 con Mateo." },
    },
    render: ({ kind, title, description }) => (
      <Button onClick={() => fire(kind as ToastKind, title, description || undefined)}>
        <Bell /> Mostrar toast
      </Button>
    ),
    code: ({ kind, title, description }) => {
      const fn = kind === "default" ? "toast" : `toast.${kind}`;
      const args = description ? `"${title}", { description: "${description}" }` : `"${title}"`;
      return `import { toast } from "sonner";

// <ThemaToaster /> ya está montado en el root de la app.
<Button onClick={() => ${fn}(${args})}>Mostrar toast</Button>`;
    },
  }),
  examples: [
    {
      id: "kinds",
      title: "Tipos",
      description: "Cada tipo trae su icono semántico y un borde teñido muy leve; el fondo es siempre el del popover.",
      code: `toast("Recordatorio enviado", { description: "Santiago Pérez lo recibirá por SMS." });
toast.success("Cita agendada", { description: "Mateo Rojas · jueves 10:00 a. m. con Daniela." });
toast.info("Hay una versión nueva de la reserva");
toast.warning("La caja cierra en 15 minutos");
toast.error("No se pudo cobrar", { description: "La tarjeta fue rechazada. Prueba otro medio." });`,
      render: () => (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast("Recordatorio enviado", { description: "Santiago Pérez lo recibirá por SMS." })}>Normal</Button>
          <Button variant="outline" onClick={() => toast.success("Cita agendada", { description: "Mateo Rojas · jueves 10:00 a. m. con Daniela." })}>Éxito</Button>
          <Button variant="outline" onClick={() => toast.info("Hay una versión nueva de la reserva")}>Info</Button>
          <Button variant="outline" onClick={() => toast.warning("La caja cierra en 15 minutos")}>Aviso</Button>
          <Button variant="outline" onClick={() => toast.error("No se pudo cobrar", { description: "La tarjeta fue rechazada. Prueba otro medio." })}>Error</Button>
        </div>
      ),
    },
    {
      id: "with-action",
      title: "Con acción y descripción",
      description: "Una acción para deshacer o ir al detalle; la descripción aporta el dato concreto.",
      code: `toast("Cita cancelada", {
  description: "Andrés Gómez, mañana a las 10:30",
  action: { label: "Deshacer", onClick: () => restore() },
});`,
      render: () => (
        <Button
          variant="destructive"
          onClick={() =>
            toast("Cita cancelada", {
              description: "Andrés Gómez, mañana a las 10:30",
              action: { label: "Deshacer", onClick: () => toast.success("Cita recuperada") },
            })
          }
        >
          <Trash2 /> Cancelar la cita
        </Button>
      ),
    },
    {
      id: "loading",
      title: "Cargando y resolver",
      description: "Un toast de carga se actualiza en sitio pasando su `id` a la siguiente llamada.",
      code: `const id = toast.loading("Exportando la nómina…", { description: "Puede tardar unos segundos." });
// …cuando termina:
toast.success("Nómina lista", { id, description: "Se descargó nomina-diciembre.xlsx" });`,
      render: () => <LoadingToastDemo />,
    },
    {
      id: "promise",
      title: "Con promesa",
      description: "`toast.promise` encadena los tres estados sin gestionar el id a mano.",
      code: `toast.promise(saveChanges(), {
  loading: "Guardando…",
  success: "Cambios guardados",
  error: "No se pudo guardar",
});`,
      render: () => (
        <Button
          variant="outline"
          onClick={() =>
            toast.promise(new Promise<void>((resolve) => window.setTimeout(resolve, 1200)), {
              loading: "Guardando…",
              success: "Cambios guardados",
              error: "No se pudo guardar",
            })
          }
        >
          Guardar con promesa
        </Button>
      ),
    },
  ],
  props: [
    { name: "topOffset", type: "number", default: "76", description: "Distancia en px desde el borde superior a la pila de toasts; libra el header de la app." },
    { name: "id", type: "string", description: "Contenedor propio: solo recibe los toasts enviados con ese toasterId (y el de la app deja de pintarlos). Lo usa la reserva en línea para que sus avisos salgan dentro de su marco." },
    { name: "position", type: '"top-right" | "top-center" | …', default: '"top-right"', description: "Dónde se apila. La reserva usa top-center en celular, tablet y widget." },
    { name: "className", type: "string", description: "Clases extra sobre el contenedor de Sonner." },
    { name: "style", type: "React.CSSProperties", description: "Estilos inline sobre el contenedor." },
  ],
  choose: {
    when: ["Se confirma algo que acaba de pasar, o se ofrece deshacerlo."],
    instead: [
      { need: "El mensaje debe quedarse a la vista", use: "alert" },
      { need: "Es el error de un campo", use: "field" },
      { need: "Hay que decidir antes de seguir", use: "confirm-dialog" },
    ],
    pitfalls: ["Un segundo Toaster sin `id` pinta cada aviso dos veces."],
  },
  guidelines: {
    do: ["Monta `<ThemaToaster />` una sola vez, en el root de la app.", "Usa `toast.success` para confirmar lo que acaba de pasar y `toast.error` para lo que falló.", "Añade `action` cuando quien lo lee pueda deshacer o ir al resultado."],
    dont: ["No uses el toast como única señal de un formulario: el error va junto al campo; el toast solo lo repite al intentar seguir.", "No uses `richColors`: el sistema mantiene el fondo sobrio y colorea solo icono y borde."],
  },
  related: ["alert", "button", "alert-dialog"],
  visual: themaToasterVisual,
});
