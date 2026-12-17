import { iconRegistry, type GlassSize, type GlassTone, type IconName, type IconSize, type IconTone } from "@/icons";

/** Los nombres salen del registro real (`src/icons/iconRegistry.ts`): uno nuevo aparece solo aquí. */
export const ICON_NAMES = Object.keys(iconRegistry) as IconName[];

/** Palabras en español para encontrar un icono sin saber su nombre en inglés. */
const ALIASES: Partial<Record<IconName, string>> = {
  appointment: "cita agenda reserva",
  calendar: "calendario fecha día",
  calendarAdd: "nueva cita agendar",
  barberChair: "silla barbero puesto",
  mustache: "bigote equipo barberos",
  scissors: "tijeras corte servicios",
  grooming: "champú productos cuidado",
  cashRegister: "caja cobro transacciones",
  wallet: "billetera pago mi pago",
  expense: "gasto recibo",
  payroll: "nómina sueldo",
  loyalty: "fidelización corona",
  loyalClients: "clientes fieles cartera",
  barbershop: "barbería tienda inicio",
  users: "clientes personas equipo",
  userAdd: "nuevo cliente alta",
  smsCode: "sms código mensaje",
  mail: "correo email",
  phone: "celular teléfono",
  notification: "aviso campana recordatorio",
  clock: "hora reloj espera",
  sparkles: "ia inteligencia clipper",
  magicWand: "ia varita sugerencia",
  success: "listo pagada correcto",
  error: "error cancelada",
  warning: "alerta advertencia",
  info: "información",
  search: "buscar lupa",
  filter: "filtrar",
  settings: "ajustes configuración",
  close: "cerrar quitar",
  check: "listo marcar",
  edit: "editar lápiz",
  copy: "copiar",
  trendUp: "sube crece",
  trendDown: "baja cae",
  star: "estrella reseña",
  chat: "chat conversación",
};

export function matchIcon(name: IconName, query: string): boolean {
  if (!query) return true;
  return `${name} ${ALIASES[name] ?? ""}`.toLowerCase().includes(query);
}

export interface SizeInfo {
  id: IconSize;
  px: number;
  where: string;
}

/** Las mismas tallas que `SIZE_MAP` en `ThemaIcon.tsx`. */
export const SIZES: readonly SizeInfo[] = [
  { id: "xs", px: 14, where: "Chips y etiquetas pequeñas" },
  { id: "sm", px: 16, where: "Botones, campos y menús, si hay que fijarlo" },
  { id: "md", px: 24, where: "Tiles y cabeceras (por defecto)" },
  { id: "lg", px: 32, where: "Estados vacíos" },
  { id: "xl", px: 40, where: "Portadas y vacíos grandes" },
];

export interface ToneInfo {
  id: IconTone;
  token: string;
  example: string;
  icon: IconName;
}

/** Los mismos tonos que `TONE_CLASSES` en `ThemaIcon.tsx`. */
export const TONES: readonly ToneInfo[] = [
  { id: "default", token: "text-foreground", example: "Agenda de hoy", icon: "calendar" },
  { id: "muted", token: "text-muted-foreground", example: "Sin notas", icon: "file" },
  { id: "primary", token: "text-primary", example: "Agendar cita", icon: "calendarAdd" },
  { id: "positive", token: "text-success", example: "Pagada", icon: "success" },
  { id: "negative", token: "text-destructive", example: "Cancelada", icon: "error" },
  { id: "warning", token: "text-warning", example: "Por confirmar", icon: "warning" },
  { id: "info", token: "text-info", example: "Recordatorio enviado", icon: "notification" },
  { id: "inverse", token: "text-primary-foreground", example: "Sobre el primario", icon: "check" },
];

export const GLASS_TONES: readonly GlassTone[] = ["brand", "violet", "blue", "green", "orange", "rose", "amber", "teal"];
export const GLASS_SIZES: readonly GlassSize[] = [48, 64, 96];

export interface GlassShortcut {
  name: IconName;
  title: string;
  note: string;
}

export const GLASS_SHORTCUTS: readonly GlassShortcut[] = [
  { name: "appointment", title: "Agenda", note: "18 citas hoy" },
  { name: "cashRegister", title: "Caja", note: "$540.000 cobrados" },
  { name: "users", title: "Clientes", note: "2 nuevos esta semana" },
  { name: "mustache", title: "Equipo", note: "3 barberos en turno" },
  { name: "scissors", title: "Servicios", note: "Corte clásico $30.000" },
  { name: "grooming", title: "Productos", note: "Cera mate y aceite" },
  { name: "loyalty", title: "Fidelización", note: "Andrés Gómez sube de nivel" },
  { name: "smsCode", title: "Recordatorios", note: "12 por SMS hoy" },
];

export interface MenuItem {
  name: IconName;
  label: string;
}

/** El menú real de la app (`src/app/navigation.ts`): un objeto de la barbería por módulo. */
export const MENU: readonly MenuItem[] = [
  { name: "barbershop", label: "Inicio" },
  { name: "appointment", label: "Calendario" },
  { name: "users", label: "Clientes" },
  { name: "loyalty", label: "Fidelización" },
  { name: "mustache", label: "Equipo" },
  { name: "scissors", label: "Servicios" },
  { name: "grooming", label: "Productos" },
  { name: "expense", label: "Gastos" },
  { name: "payroll", label: "Nómina" },
  { name: "cashRegister", label: "Transacciones" },
];
