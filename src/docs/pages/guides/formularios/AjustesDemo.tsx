import * as React from "react";
import { SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { VisualStage } from "../../../components/EntryVisuals";

const HOURS = [
  { value: "2", label: "2 horas antes" },
  { value: "24", label: "Un día antes" },
  { value: "48", label: "Dos días antes" },
];

export const SETTINGS_CODE = `<SettingsBlock title="Recordatorios" hint="Lo que recibe el cliente antes de su cita.">
  <SettingsSwitch label="Enviar recordatorio" hint="Por SMS y correo." checked={activo} onCheckedChange={setActivo} />
  {activo && (
    <SettingsRow label="Cuándo">
      <SingleSelect options={HORAS} value={horas} onValueChange={setHoras} aria-label="Cuándo se envía" />
    </SettingsRow>
  )}
</SettingsBlock>`;

/** Un formulario de ajustes: la etiqueta a la izquierda, el control a la derecha y lo que depende, debajo. */
export function SettingsDemo() {
  const [active, setActive] = React.useState(true);
  const [hours, setHours] = React.useState("24");
  const [confirm, setConfirm] = React.useState(false);
  return (
    <VisualStage>
      <div className="w-full max-w-xl rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
        <SettingsBlock title="Recordatorios" hint="Lo que recibe el cliente antes de su cita.">
          <SettingsSwitch label="Enviar recordatorio" hint="Por SMS y correo." checked={active} onCheckedChange={setActive} />
          {active && (
            <SettingsRow label="Cuándo">
              <SingleSelect options={HOURS} value={hours} onValueChange={(value) => setHours(value ?? "24")} aria-label="Cuándo se envía" />
            </SettingsRow>
          )}
          <SettingsSwitch label="Pedir confirmación" hint="El cliente responde si viene." checked={confirm} onCheckedChange={setConfirm} />
        </SettingsBlock>
      </div>
    </VisualStage>
  );
}
