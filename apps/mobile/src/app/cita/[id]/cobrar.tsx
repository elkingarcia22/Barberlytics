import { AppointmentGate } from "~/agenda/AppointmentGate";
import { CheckoutSheet } from "~/agenda/CheckoutSheet";

export default function Screen() {
  return <AppointmentGate>{({ appointment, ctx }) => <CheckoutSheet appointment={appointment} ctx={ctx} />}</AppointmentGate>;
}
