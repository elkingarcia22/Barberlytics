import { ThemaIcon, type IconName } from "@/icons";
import { GlowCard } from "../../dos/DosBits";
import { AGENDA_SPLIT, NOT_ON_PHONE } from "./movilData";

/** Lo de la web que no se lleva al teléfono y qué ocupa su lugar. */
export function NotOnPhone() {
  return (
    <GlowCard className="p-2 sm:p-3">
      <ul className="grid lg:grid-cols-2 lg:gap-x-4">
        {NOT_ON_PHONE.map((item) => (
          <li key={item.web} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1.2fr)] items-center gap-3 border-b border-border/40 px-3 py-3.5 text-sm">
            <span className="text-text-muted line-through decoration-text-muted/60">{item.web}</span>
            <ThemaIcon name="arrowRight" className="size-4 text-primary" />
            <span className="font-semibold text-text-primary">{item.phone}</span>
          </li>
        ))}
      </ul>
    </GlowCard>
  );
}

const SPLIT_ICONS: Readonly<Record<string, IconName>> = { vista: "eyeOn", hoja: "sliders", gesto: "phone" };

/** El calendario de la web, repartido: qué se ve, qué se guarda y qué se hace con el dedo. */
export function AgendaSplit() {
  return (
    <GlowCard className="grid md:grid-cols-3">
      {AGENDA_SPLIT.map((column) => (
        <section key={column.id} aria-label={column.title} className="flex flex-col gap-4 border-border/50 p-6 max-md:border-b max-md:last:border-b-0 md:border-r md:last:border-r-0">
          <div>
            <h3 className="flex items-center gap-2.5 font-heading text-lg font-bold text-text-primary">
              <ThemaIcon name={SPLIT_ICONS[column.id]} className="size-5 text-primary" />
              {column.title}
            </h3>
            <p className="mt-1 text-sm text-text-secondary">{column.note}</p>
          </div>
          <ul className="flex flex-col gap-2.5 text-[15px] text-text-primary">
            {column.items.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </GlowCard>
  );
}
