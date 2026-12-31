import type { MockTeamRole } from "../db";

/** Lo que cada cuenta guarda para sí, además de su ficha: no es de la barbería ni del navegador. */
export interface MockAccountState {
  language?: string;
  /** El enlace secreto de su agenda para otro calendario; sin él, no está conectado. */
  calendarToken?: string;
  /** Los navegadores donde aceptó los avisos. */
  pushDevices?: readonly string[];
  /** Con cuál de sus perfiles está trabajando, si tiene más de uno. */
  profile?: MockTeamRole;
  /** El celular nuevo que puso desde su enlace, si lo cambió. */
  phone?: string;
  /** El celular nuevo que falta confirmar con el código. */
  pendingPhone?: string;
  /** Ya respondió si quiere traer sus clientes. */
  importOfferClosed?: boolean;
  /** A cuál de sus empresas entró. */
  companyId?: string;
}

/** La contraseña de una recepción. Un servidor real guarda solo el resumen cifrado, nunca el texto. */
export interface MockPassword {
  value: string;
  updatedAt: string;
  updatedBy: string;
}

export interface MockAccountsState {
  byId: Readonly<Record<string, MockAccountState>>;
  /** Por ficha de equipo. */
  passwords: Readonly<Record<string, MockPassword>>;
}

export const emptyAccounts = (): MockAccountsState => ({ byId: {}, passwords: {} });
