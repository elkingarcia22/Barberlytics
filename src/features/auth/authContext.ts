import * as React from "react";
import type { AccountCompany, AuthProvider, AuthStatus, AuthUser, EmailOtpRequest, EmailOtpVerify, OtpRequest, OtpVerify, PasswordLogin, Session } from "./types";

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  /** Paso 1 de entrar: pide el código por SMS al celular. */
  requestCode: (body: OtpRequest | EmailOtpRequest) => Promise<void>;
  /** Paso 2: el código correcto abre la sesión. */
  verifyCode: (body: OtpVerify | EmailOtpVerify) => Promise<AuthUser>;
  /** Recepción con la contraseña de su ficha. */
  loginWithPassword: (body: PasswordLogin) => Promise<AuthUser>;
  /** Las empresas entre las que falta elegir; vacío si trabaja en una sola o ya eligió. */
  pendingCompanies: readonly AccountCompany[];
  chooseCompany: (companyId: string) => Promise<void>;
  /** Trabajar con otro de los perfiles propios: vuelve a pedir todo con ese rol. */
  switchProfile: (role: NonNullable<AuthUser["teamRole"]>) => Promise<void>;
  /** Entra con una cuenta de Google u Outlook vinculada. */
  loginWithProvider: (provider: AuthProvider) => Promise<AuthUser>;
  /** Abre una sesión que llegó por otra vía (el registro, el desbloqueo por correo). */
  startSession: (session: Session) => AuthUser;
  logout: () => Promise<void>;
  /** Vuelve a pedir el perfil (p. ej. tras editarlo). */
  refresh: () => Promise<void>;
}

export const AuthContext = React.createContext<AuthContextValue | null>(null);
