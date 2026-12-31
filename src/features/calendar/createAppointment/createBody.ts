import type { CreateDraft } from "./useCreateDraft";

/** Lo que recibe cada propuesta de «Crear cita»: el motor, la sucursal (para las horas libres) y crear un cliente. */
export interface CreateBodyProps {
  draft: CreateDraft;
  branchId: string;
  /** Crear a quien no está: con lo que se estaba buscando. Sin permiso para crear clientes, no sale. */
  onCreateClient?: (query: string) => void;
  /** Agregar un invitado al cliente elegido. Sin permiso para crearlos, no sale. */
  onCreateGuest?: () => void;
  /** Puede cobrar: sale «Agendar y cobrar». */
  canCharge?: boolean;
}
