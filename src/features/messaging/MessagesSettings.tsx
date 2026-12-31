import { MessageLog } from "./MessageLog";
import { SmsBalanceCard } from "./SmsBalanceCard";

/** Configuración › Mensajes: los SMS que quedan y todo lo que se le ha enviado a los clientes. */
export function MessagesSettings() {
  return (
    <div className="space-y-5">
      <SmsBalanceCard />
      <MessageLog />
    </div>
  );
}
