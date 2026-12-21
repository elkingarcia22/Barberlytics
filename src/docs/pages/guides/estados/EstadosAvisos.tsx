import * as React from "react";
import { toast } from "sonner";
import { BellRing } from "@/icons/glyphs/BellRing";
import { UserX } from "@/icons/glyphs/UserX";
import { Wallet } from "@/icons/glyphs/Wallet";
import { ThemaIcon } from "@/icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AttentionCenter } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays/ConfirmDialog";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";

/* ── Toast: lo que ya pasó ─────────────────────────────────────────────────────────────── */

const TOASTS = {
  success: `toast.success("Recordatorio enviado a Carlos Rojas", { description: "SMS · mañana 10:30 con Daniela Osorio" });`,
  error: `toast.error("No pudimos enviar el SMS", { description: "Vuelve a intentarlo en unos segundos." });`,
} as const;

export function ToastScene() {
  const [last, setLast] = React.useState<keyof typeof TOASTS | null>(null);
  const send = () => {
    setLast("success");
    toast.success("Recordatorio enviado a Carlos Rojas", {
      description: "SMS · mañana 10:30 con Daniela Osorio",
    });
  };
  const fail = () => {
    setLast("error");
    toast.error("No pudimos enviar el SMS", {
      description: "Vuelve a intentarlo en unos segundos.",
      action: { label: "Reintentar", onClick: send },
    });
  };
  return (
    <div className="space-y-3">
      <VisualStage className="min-h-[260px]">
        <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-primary">
              Carlos Rojas
            </p>
            <span className="rounded-full bg-info/15 px-2 py-0.5 text-[11px] font-semibold text-info-text">
              Mañana 10:30
            </span>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Arreglo de barba · Daniela Osorio · $15.000
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="outline" onClick={fail}>
              Simular un fallo
            </Button>
            <Button size="sm" onClick={send}>
              <ThemaIcon name="send" />
              Recordar por SMS
            </Button>
          </div>
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">
          Toca un botón: el aviso sale abajo
        </span>
      </VisualStage>
      <code
        key={last ?? "none"}
        className="dos-rise block overflow-x-auto rounded-2xl border border-border/60 bg-card/70 px-5 py-3.5 font-mono text-xs text-text-primary"
      >
        {last ? TOASTS[last] : `import { toast } from "sonner";`}
      </code>
    </div>
  );
}

/* ── Alert: lo que se queda ────────────────────────────────────────────────────────────── */

const ALERTS = [
  {
    variant: "info",
    name: "Info",
    title: "Se importaron 234 de 300 clientes",
    body: "Los 66 restantes tienen el celular mal escrito. Descarga el detalle para corregirlos.",
  },
  {
    variant: "success",
    name: "Éxito",
    title: "La agenda de mañana está completa",
    body: "Mateo Ruiz, Daniela Osorio y Santiago Pérez no tienen huecos libres.",
  },
  {
    variant: "warning",
    name: "Atención",
    title: "Quedan 3 citas sin cobrar",
    body: "El turno de Daniela Osorio cierra en 2 horas.",
  },
  {
    variant: "destructive",
    name: "Problema",
    title: "3 recordatorios por SMS no salieron",
    body: "Revisa el saldo de mensajes en Configuración › Notificaciones.",
  },
] as const;

export function AlertGallery() {
  const [selected, setSelected] = React.useState<string>(ALERTS[2].variant);
  const current = ALERTS.find((item) => item.variant === selected) ?? ALERTS[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[200px_minmax(0,1fr)]">
      <div
        role="radiogroup"
        aria-label="Variantes de Alert"
        className="flex gap-1.5 overflow-x-auto lg:flex-col"
      >
        {ALERTS.map((item) => (
          <button
            key={item.variant}
            type="button"
            role="radio"
            aria-checked={item.variant === current.variant}
            onClick={() => setSelected(item.variant)}
            className={cn(
              "shrink-0 rounded-xl border px-4 py-2.5 text-left text-sm transition-all",
              item.variant === current.variant
                ? "border-primary/60 bg-primary/10 font-semibold text-text-primary"
                : "border-transparent text-text-secondary hover:bg-muted",
            )}
          >
            {item.name}
            <span className="block font-mono text-[11px] font-normal text-text-muted">
              {item.variant}
            </span>
          </button>
        ))}
      </div>
      <VisualStage className="min-h-[260px]">
        <div className="w-full max-w-md space-y-3">
          <p className="text-xs font-medium text-text-muted">
            Clientes · 1.240 en total
          </p>
          <div key={current.variant} className="dos-rise">
            <Alert variant={current.variant}>
              <AlertTitle>{current.title}</AlertTitle>
              <AlertDescription>{current.body}</AlertDescription>
            </Alert>
          </div>
          <div className="space-y-1.5" aria-hidden>
            {["w-3/4", "w-2/3", "w-1/2"].map((width) => (
              <div
                key={width}
                className={cn("h-2.5 rounded-full bg-surface-muted", width)}
              />
            ))}
          </div>
        </div>
      </VisualStage>
    </div>
  );
}

/* ── AttentionCenter: lo que hay que atender ───────────────────────────────────────────── */

export function AttentionScene() {
  return (
    <VisualStage className="min-h-[300px] items-start">
      <AttentionCenter
        className="w-full max-w-2xl"
        defaultOpen
        label="Lo que hay por atender hoy"
        calmTitle="Todo al día"
        calmDetail="Ninguna cita necesita nada."
        topics={[
          {
            id: "unpaid",
            icon: Wallet,
            label: "Citas sin cobrar",
            hint: "Atendidas hoy y todavía sin pago registrado.",
            count: 2,
            tone: "warning",
            cases: [
              {
                id: "c1",
                title: "Andrés Gómez",
                description: "Corte clásico · Mateo Ruiz · $30.000",
                action: {
                  label: "Cobrar",
                  onSelect: () =>
                    toast.success("Cobro registrado", {
                      description: "Andrés Gómez · $30.000",
                    }),
                },
                onView: () => toast("Abriría la cita"),
              },
              {
                id: "c2",
                title: "Julián Mora",
                description: "Corte + barba · Santiago Pérez · $45.000",
                onView: () => toast("Abriría la cita"),
              },
            ],
          },
          {
            id: "reminders",
            icon: BellRing,
            label: "Recordatorios sin confirmar",
            hint: "Citas de mañana cuyo cliente no respondió el SMS ni el correo.",
            count: 3,
            tone: "brand",
            onOpen: () => toast("Llevaría a las citas de mañana"),
          },
          {
            id: "lost",
            icon: UserX,
            label: "Clientes que no vuelven",
            hint: "Pasaron más de 60 días desde su última visita.",
            count: 5,
            tone: "negative",
            onOpen: () => toast("Llevaría a Clientes › Seguimiento"),
          },
        ]}
      />
    </VisualStage>
  );
}

/* ── Confirmar antes de lo que no se deshace ───────────────────────────────────────────── */

export function ConfirmScene() {
  const [cancelled, setCancelled] = React.useState(false);
  return (
    <VisualStage className="min-h-[240px]">
      <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-text-primary">Julián Mora</p>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-semibold",
              cancelled
                ? "bg-destructive/15 text-destructive-text"
                : "bg-success/15 text-success-text",
            )}
          >
            {cancelled ? "Cancelada" : "Confirmada"}
          </span>
        </div>
        <p className="mt-1 text-xs text-text-muted">
          Hoy 11:15 · Corte + barba · Santiago Pérez
        </p>
        <div className="mt-4 flex justify-end gap-2">
          {cancelled ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCancelled(false)}
            >
              <ThemaIcon name="rotateLeft" />
              Volver a empezar
            </Button>
          ) : (
            <ConfirmDialog
              trigger={
                <Button size="sm" variant="destructive">
                  Cancelar cita
                </Button>
              }
              variant="destructive"
              title="¿Cancelar la cita de Julián Mora?"
              description="Se libera el turno de las 11:15 con Santiago Pérez y le avisamos por SMS. No se puede deshacer."
              confirmLabel="Cancelar cita"
              cancelLabel="Volver"
              onConfirm={() => {
                setCancelled(true);
                toast.success("Cita cancelada", {
                  description: "Le avisamos a Julián Mora por SMS.",
                });
              }}
            />
          )}
        </div>
      </div>
      <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">
        Toca «Cancelar cita»
      </span>
    </VisualStage>
  );
}
