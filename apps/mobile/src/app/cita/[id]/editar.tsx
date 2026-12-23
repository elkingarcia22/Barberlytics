import { AppointmentGate } from "~/agenda/AppointmentGate";
import { EditAppointmentSheet } from "~/agenda/AppointmentFormSheet";

export default function Screen() {
  return <AppointmentGate>{({ appointment, ctx }) => <EditAppointmentSheet appointment={appointment} ctx={ctx} />}</AppointmentGate>;
}
