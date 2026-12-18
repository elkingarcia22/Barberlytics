import * as React from "react";
import { StatusBadge, type StatusVocabulary } from "@/components/data-display";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { CircleCheck } from "@/icons/glyphs/CircleCheck";
import { Clock } from "@/icons/glyphs/Clock";
import { UserX } from "@/icons/glyphs/UserX";
import { Wallet } from "@/icons/glyphs/Wallet";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";

/** Los estados de una cita, cada uno con su nombre, su color, su icono y lo que significa. */
type Appointment = "booked" | "late" | "toCharge" | "paid" | "noShow";

const APPOINTMENT: StatusVocabulary<Appointment> = {
  booked: { variant: "info", label: "Agendada", icon: CalendarCheck, hint: "Tiene hora y todavía no llega" },
  late: { variant: "warning", label: "Va tarde", icon: Clock, hint: "Pasaron diez minutos de su hora" },
  toCharge: { variant: "warning", label: "Por cobrar", icon: Wallet, hint: "Ya se atendió y falta el pago" },
  paid: { variant: "positive", label: "Cobrada", icon: CircleCheck, hint: "Atendida y pagada" },
  noShow: { variant: "negative", label: "No vino", icon: UserX, hint: "Pasó la hora y nadie llegó" },
};

const ROWS: readonly { id: Appointment; meaning: string; next: string }[] = [
  { id: "booked", meaning: "Tiene hora y todavía no llega.", next: "Ingresar al cliente" },
  { id: "late", meaning: "Pasaron diez minutos de su hora.", next: "Llamarlo o reagendar" },
  { id: "toCharge", meaning: "Ya se atendió y falta el pago.", next: "Cobrar" },
  { id: "paid", meaning: "Atendida y pagada.", next: "Nada más" },
  { id: "noShow", meaning: "Pasó la hora y nadie llegó.", next: "Ofrecerle otra hora" },
];

export const VOCABULARY_CODE = `// Un archivo por módulo: el nombre, el color y el icono de cada estado se deciden una vez
export const CITA: StatusVocabulary<EstadoCita> = {
  booked:   { variant: "info",     label: "Agendada",   icon: CalendarCheck, hint: "Tiene hora y todavía no llega" },
  toCharge: { variant: "warning",  label: "Por cobrar", icon: Wallet,        hint: "Ya se atendió y falta el pago" },
  noShow:   { variant: "negative", label: "No vino",    icon: UserX,         hint: "Pasó la hora y nadie llegó" },
};

// En la tabla, en el panel y en el calendario, siempre igual
<StatusBadge status={cita.status} vocabulary={CITA} />`;

export function NamedStates() {
  const [selected, setSelected] = React.useState<Appointment>("booked");
  const current = ROWS.find((row) => row.id === selected) ?? ROWS[0];
  return (
    <VisualStage className="min-h-[260px]">
      <div className="flex w-full max-w-xl flex-col items-center gap-6">
        <div role="radiogroup" aria-label="Estado de la cita" className="flex flex-wrap justify-center gap-2">
          {ROWS.map((row) => (
            <button
              key={row.id}
              type="button"
              role="radio"
              aria-checked={row.id === selected}
              onClick={() => setSelected(row.id)}
              className={cn("rounded-full p-1 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", row.id === selected && "ring-2 ring-primary")}
            >
              <StatusBadge status={row.id} vocabulary={APPOINTMENT} />
            </button>
          ))}
        </div>
        <dl key={current.id} className="dos-rise grid w-full grid-cols-2 gap-6 rounded-2xl border border-border/60 bg-surface p-5 text-sm">
          <div>
            <dt className="text-text-muted">Qué significa</dt>
            <dd className="mt-1 font-medium text-text-primary">{current.meaning}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Qué sigue</dt>
            <dd className="mt-1 font-medium text-text-primary">{current.next}</dd>
          </div>
        </dl>
      </div>
    </VisualStage>
  );
}
