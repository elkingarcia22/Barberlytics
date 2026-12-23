import * as React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { OFFLINE_ACTIONS, blockedReason, connectionText, type Connection, type OfflineAction } from "./usabilityData";

/** Sin señal: qué puede esperar y qué no. Corta la conexión, haz cosas y vuelve a conectar. */
const SENDING_MS = 1600;
const BACK_MS = 2000;
const TONE: Readonly<Record<Connection, string>> = {
  online: "",
  offline: "border-warning/30 bg-warning/10 text-warning-text",
  sending: "border-border/60 bg-muted text-text-primary",
  back: "border-success/25 bg-success/10 text-success-text",
};

export function OfflineLab() {
  const [phase, setPhase] = React.useState<Connection>("offline");
  const [pending, setPending] = React.useState<readonly string[]>([]);
  const [doneId, setDoneId] = React.useState<string>();
  const isOffline = phase === "offline";

  React.useEffect(() => {
    if (phase !== "sending" && phase !== "back") return;
    const timer = window.setTimeout(
      () => {
        setPending([]);
        setPhase(phase === "sending" ? "back" : "online");
      },
      phase === "sending" ? SENDING_MS : BACK_MS
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  const connect = (isOn: boolean) => {
    setDoneId(undefined);
    setPhase(!isOn ? "offline" : pending.length ? "sending" : "back");
  };
  const act = (id: string) => (isOffline ? setPending((prev) => [...prev, id]) : setDoneId(id));
  const statusOf = (action: OfflineAction) => {
    if (!isOffline) return action.id === doneId ? "Listo: ya lo ven los demás." : undefined;
    if (action.policy === "block") return blockedReason(action.label);
    return pending.includes(action.id) ? "Se envía al volver" : "Puede esperar";
  };
  return (
    <GlowCard className="grid md:grid-cols-2">
      <div className="flex items-center justify-center bg-surface-subtle p-6">
        <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-border/60 bg-background">
          <p className="px-4 py-3 text-center text-[15px] font-semibold text-text-primary">Carlos Pérez</p>
          <p aria-live="polite" className={cn("flex min-h-10 items-center justify-center border-y px-4 py-2 text-center text-sm font-medium", phase === "online" ? "border-transparent" : TONE[phase])}>
            {connectionText(phase, pending.length)}
          </p>
          <ul className="flex flex-col gap-3 p-4">
            {OFFLINE_ACTIONS.map((action) => {
              const isBlocked = isOffline && action.policy === "block";
              const isQueued = pending.includes(action.id);
              const status = statusOf(action);
              const noteId = `sin-conexion-${action.id}`;
              return (
                <li key={action.id}>
                  <Button
                    variant="outline"
                    className="h-11 w-full"
                    disabled={isBlocked || isQueued || phase === "sending"}
                    aria-describedby={status ? noteId : undefined}
                    onClick={() => act(action.id)}
                  >
                    {action.label}
                  </Button>
                  <p id={noteId} className="mt-1 min-h-4 text-xs text-text-secondary">
                    {status}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="flex flex-col justify-center gap-5 border-t border-border/50 p-6 md:border-l md:border-t-0">
        <label className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 p-4 text-sm font-semibold text-text-primary">
          Conexión
          <Switch checked={!isOffline} onCheckedChange={connect} />
        </label>
        <dl className="flex flex-col gap-4 text-[15px] leading-relaxed text-text-secondary">
          <div>
            <dt className="font-semibold text-text-primary">Lo que solo suma, espera</dt>
            <dd>Se guarda en el teléfono y se envía al volver la señal, en orden.</dd>
          </div>
          <div>
            <dt className="font-semibold text-text-primary">Lo que otro puede cambiar, no</dt>
            <dd>La agenda y la caja se mueven en otros teléfonos. El botón se apaga y dice por qué.</dd>
          </div>
          <div>
            <dt className="font-semibold text-text-primary">Lo ya cargado se queda</dt>
            <dd>La franja dice de qué hora es lo que ves.</dd>
          </div>
        </dl>
      </div>
    </GlowCard>
  );
}
