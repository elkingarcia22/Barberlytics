import { toast } from "~/vaho/feedback";

let last: string | number | undefined;

/** El aviso de lo último que se hizo en la agenda. Quita el anterior: su «Deshacer» ya no volvería a donde dice. */
export function agendaNotice(...[title, options]: Parameters<typeof toast.success>): void {
  if (last !== undefined) toast.dismiss(last);
  last = toast.success(title, options);
}
