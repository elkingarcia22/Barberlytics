import { cn } from "@/lib/utils";

export interface BarberPoleProps {
  className?: string;
}

/**
 * El poste de barbería: un tubo de vidrio con las franjas subiendo, entre dos remates de metal con
 * el gradiente de marca. Todo sale del tema. Decorativo. El alto lo pone el contenedor (`h-64`,
 * `self-stretch`…, desde unos 96px); el ancho es de 44px.
 */
export function BarberPole({ className }: BarberPoleProps) {
  return (
    <div aria-hidden data-slot="barber-pole" className={cn("pole-stand flex w-11 flex-col items-center", className)}>
      <span className="pole-metal size-[18px]" />
      <span className="pole-metal -mt-px h-2 w-2.5 rounded-none" />
      <span className="pole-metal h-3 w-9" />
      <span className="pole w-6 flex-1" />
      <span className="pole-metal h-3 w-9" />
      <span className="pole-metal h-[7px] w-3.5 rounded-none" />
      <span className="pole-metal h-[9px] w-11" />
    </div>
  );
}
