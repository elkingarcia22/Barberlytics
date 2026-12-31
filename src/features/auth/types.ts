import { z } from "zod";
import { parseE164 } from "@/components/forms/phoneCountries";

export const userRoleSchema = z.enum(["admin", "manager", "member"]);
export type UserRole = z.infer<typeof userRoleSchema>;

/**
 * Celular en E.164 tal como lo emite `PhoneInput`, completo según el país:
 * un celular de Colombia tiene 10 dígitos, uno de Chile 9. Si faltan, el
 * mensaje dice cuántos son.
 */
export const phoneSchema = z
  .string()
  .min(1, "Escribe tu celular")
  .superRefine((value, ctx) => {
    const { country, national } = parseE164(value);
    if (!country || !/^\d+$/.test(national)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Ese número no parece válido" });
      return;
    }
    if (national.length < country.length) {
      const missing = country.length - national.length;
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Un celular de ${country.name} tiene ${country.length} dígitos; ${missing === 1 ? "falta 1" : `faltan ${missing}`}`,
      });
    }
  });

const teamRoleSchema = z.enum(["owner", "admin", "recepcion", "barbero-comision", "barbero-renta"]);

export const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  avatarUrl: z.string().url().optional().nullable(),
  /** El rol en la barbería y la ficha de equipo (el servidor recorta con ellos). */
  teamRole: teamRoleSchema.optional(),
  memberId: z.string().optional(),
  /** Sus perfiles si tiene más de uno (dueño que también atiende), el principal primero. */
  profiles: z.array(teamRoleSchema).optional(),
  /** El idioma guardado en la cuenta; sin él, el del navegador. */
  language: z.string().optional(),
  /** Trae clientela propia y aún no la importa. */
  offersClientImport: z.boolean().optional(),
});
export type AuthUser = z.infer<typeof authUserSchema>;

/** Una barbería en la que trabaja la cuenta. `expired`: el plan venció; `none`: no tiene plan. */
export const accountCompanySchema = z.object({
  id: z.string(),
  name: z.string(),
  logo: z.string().nullable(),
  roles: z.array(teamRoleSchema),
  status: z.enum(["active", "expired", "none"]),
});
export type AccountCompany = z.infer<typeof accountCompanySchema>;

export const sessionSchema = z.object({
  accessToken: z.string().min(1),
  user: authUserSchema,
  /** Solo si trabaja en más de una: elige a cuál entra. */
  companies: z.array(accountCompanySchema).optional(),
});
export type Session = z.infer<typeof sessionSchema>;

/**
 * Por dónde llega el código para entrar: SMS al celular, o —si el SMS no
 * llega— al correo de respaldo que la persona verificó en Configuración.
 */
export const otpChannelSchema = z.enum(["sms", "email"]);
export type OtpChannel = z.infer<typeof otpChannelSchema>;

/** Paso 1: el celular al que se envía el código. Sin `channel`, va por SMS. */
export const otpRequestSchema = z.object({ phone: phoneSchema, channel: otpChannelSchema.optional() });
export type OtpRequest = z.infer<typeof otpRequestSchema>;

export const OTP_LENGTH = 6;

/** Paso 2: el código que llegó por SMS. */
export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().length(OTP_LENGTH, `Escribe los ${OTP_LENGTH} dígitos`),
});
export type OtpVerify = z.infer<typeof otpVerifySchema>;

/** Entrar con el correo: el código llega ahí y el celular no hace falta. */
export interface EmailOtpRequest {
  email: string;
}
export interface EmailOtpVerify extends EmailOtpRequest {
  code: string;
}

/** Recepción, si se la activaron en su ficha. */
export interface PasswordLogin {
  phone: string;
  password: string;
}

/** Cuentas externas con las que se puede entrar. `microsoft` es «Outlook» en pantalla. */
export const authProviderSchema = z.enum(["google", "microsoft"]);
export type AuthProvider = z.infer<typeof authProviderSchema>;

const emailSchema = z.string().trim().min(1, "Escribe tu correo").email("Ese correo no parece válido");

/** Olvidé mi número: se manda al correo registrado. */
export const recoveryRequestSchema = z.object({
  email: z.string().min(1, "Escribe tu correo").email("Ese correo no parece válido"),
});
export type RecoveryRequest = z.infer<typeof recoveryRequestSchema>;

const required = (message: string) => z.string().trim().min(1, message);

/** Crear cuenta: la barbería queda pendiente de activar. */
export const signupRequestSchema = z.object({
  firstName: required("Escribe tu nombre"),
  lastName: required("Escribe tus apellidos"),
  company: required("Escribe el nombre de tu barbería"),
  email: emailSchema,
  phone: phoneSchema,
  barbers: z
    .number({ error: "Escribe cuántos barberos tiene tu equipo" })
    .int("Escribe un número entero")
    .min(1, "Al menos 1 barbero"),
  country: required("Elige tu país"),
  timezone: required("Elige tu zona horaria"),
  /** Términos y tratamiento de datos: sin aceptarlos no se crea la cuenta. */
  acceptTerms: z.boolean().refine((value) => value, "Acepta los términos y el tratamiento de datos para seguir"),
  /** El código que llegó al celular: lo verifica en el mismo registro. Vacío hasta pedirlo. */
  code: z.string().optional(),
});
export type SignupRequest = z.infer<typeof signupRequestSchema>;

/** El plan elegido en «Planes» antes de crear la cuenta. */
export interface SignupPlan {
  id: string;
  trial: boolean;
}

/** Lo que deja listo el registro: la sucursal con el paquete del país (docs/API_CONTRACT.md, «Registro»). */
export const signupSetupSchema = z.object({
  branchId: z.string(),
  country: z.enum(["CO", "MX", "US"]).nullable(),
  currency: z.string(),
  timezone: z.string(),
  taxGroup: z.string().nullable(),
  holidays: z.number(),
  gateways: z.array(z.string()),
});
export type SignupSetup = z.infer<typeof signupSetupSchema>;

/** El registro entra directo: la sesión y lo que quedó listo. */
export const signupResultSchema = sessionSchema.extend({ setup: signupSetupSchema });
export type SignupResult = z.infer<typeof signupResultSchema>;

/** El correo de respaldo de quien tiene la sesión; `null` si no lo ha configurado. */
export const backupEmailSchema = z.object({ email: z.string().email().nullable() });
export type BackupEmail = z.infer<typeof backupEmailSchema>;

/** Configurar el respaldo: primero se manda un código al correo nuevo… */
export const backupEmailRequestSchema = z.object({ email: emailSchema });
export type BackupEmailRequest = z.infer<typeof backupEmailRequestSchema>;

/** …y el correo queda activo cuando ese código vuelve. */
export const backupEmailVerifySchema = z.object({
  email: emailSchema,
  code: z.string().length(OTP_LENGTH, `Escribe los ${OTP_LENGTH} dígitos`),
});
export type BackupEmailVerify = z.infer<typeof backupEmailVerifySchema>;

/** Por qué se abre un ticket desde el login; soporte lo usa para priorizar. */
export const ticketReasonSchema = z.enum(["recovery", "lockout", "other"]);
export type TicketReason = z.infer<typeof ticketReasonSchema>;

export const supportTicketSchema = z.object({
  name: required("Escribe tu nombre completo"),
  company: required("Escribe el nombre de tu barbería"),
  email: emailSchema,
  phone: phoneSchema,
  message: required("Cuéntanos qué pasó").max(1000, "Máximo 1000 caracteres"),
  reason: ticketReasonSchema,
});
export type SupportTicketRequest = z.infer<typeof supportTicketSchema>;

export const supportTicketResponseSchema = z.object({ id: z.string() });
export type SupportTicketResponse = z.infer<typeof supportTicketResponseSchema>;

export type AuthStatus ="loading" | "authenticated" | "anonymous";
