import { initialsOf } from "@/components/scheduling";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/** La foto de una persona en un resultado, con las medidas del recuadro de los demás: los nombres quedan alineados. */
export function PersonPhoto({ name, src }: { name: string; src: string | null }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center" aria-hidden>
      <Avatar>
        {src && <AvatarImage src={src} alt="" />}
        <AvatarFallback>{initialsOf(name)}</AvatarFallback>
      </Avatar>
    </span>
  );
}
