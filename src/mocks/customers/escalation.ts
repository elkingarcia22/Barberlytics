import { escalationOf, type EscalationRules } from "@/features/customers/engine";
import { db } from "../db";

/**
 * La escalada de la barbería: cuándo pasa un cliente de «Tarde» a «Se está yendo» y a «Perdido», tal como la dejó el
 * dueño en las reglas del seguimiento. Todo el servidor la lee de aquí, así la lista, la cola y Retención cuentan igual.
 */
export const shopEscalation = (): EscalationRules => escalationOf(db.customers.followUps?.rules?.escalation);
