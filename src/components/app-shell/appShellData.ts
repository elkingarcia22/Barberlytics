import type * as React from "react";
import { iconComponent } from "@/icons";
import { Armchair } from "@/icons/glyphs/Armchair";
import { ConciergeBell } from "@/icons/glyphs/ConciergeBell";
import { Crown } from "@/icons/glyphs/Crown";
import { Scissors } from "@/icons/glyphs/Scissors";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import type { GlyphIcon } from "@/icons/glyphs";

/**
 * Los datos de demostración del marco: una barbería con su menú, sus cuentas, sus avisos y su búsqueda.
 * Son los valores por defecto de `ShellConfig` y los que usan las muestras de la doc; la app real
 * inyecta los suyos.
 */

/** Third-level leaf (inside a drilled panel). */
export interface NavLeaf {
  id: string;
  label: string;
  /** Ruta de la app; el shell la entrega en `onNavigate`. */
  path?: string;
  badge?: string;
  badgeIcon?: NavIcon;
}

/** Second-level item: with children it drills into its own panel. */
export interface NavChild {
  id: string;
  label: string;
  /** Una línea de contexto; la muestra la tarjeta del nivel al entrar. */
  description?: string;
  /** Una marca corta al final de la fila («Solo app»). */
  badge?: string;
  /** La marca es este icono: sale al pasar por la fila, y su texto, al pasar por él. */
  badgeIcon?: NavIcon;
  path?: string;
  children?: readonly NavLeaf[];
}

/** Root item: with children it behaves as an in-place accordion. */
/**
 * El glifo de una entrada del menú: un componente que el menú pinta con su tamaño y grosor.
 * Sirve un icono de Lucide o uno del registro (`iconComponent("barberChair")`).
 */
export type NavIcon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

export interface NavRoot {
  kind: "item";
  id: string;
  label: string;
  icon: NavIcon;
  badge?: string;
  /** Un detalle al final de la fila (la pastilla del color activo). Plegado no se ve. */
  trailing?: React.ReactNode;
  path?: string;
  /** Abre algo encima (un panel) en vez de ir a una pantalla: la fila no queda como el lugar donde estás. */
  onSelect?: () => void;
  children?: readonly NavChild[];
}

export interface NavGroup {
  kind: "group";
  label: string;
  /** Un control en la misma línea del rótulo, como un filtro de lo que cuelga debajo. Plegado no se ve. */
  action?: React.ReactNode;
}

export type NavEntry = NavRoot | NavGroup;

/** Menú de demostración; la app real inyecta el suyo vía `ShellConfig.navigation`. */
export const NAV_TREE: readonly NavEntry[] = [
  // El marco trata el id `objetivos` como la vuelta al inicio (`onNavigateHome`) y es su nodo activo por defecto.
  { kind: "item", id: "objetivos", label: "Inicio", icon: iconComponent("barbershop") },
  { kind: "item", id: "calendario", label: "Calendario", icon: iconComponent("appointment") },

  { kind: "group", label: "Negocio" },
  {
    kind: "item",
    id: "clientes",
    label: "Clientes",
    icon: iconComponent("users"),
    children: [
      { id: "clientes-lista", label: "Lista" },
      { id: "seguimiento", label: "Seguimiento" },
      { id: "retencion", label: "Retención" },
      { id: "fidelizacion", label: "Fidelización" },
    ],
  },
  {
    kind: "item",
    id: "catalogo",
    label: "Catálogo",
    icon: iconComponent("scissors"),
    children: [
      { id: "servicios", label: "Servicios" },
      { id: "productos", label: "Productos" },
    ],
  },
  {
    kind: "item",
    id: "dinero",
    label: "Dinero",
    icon: iconComponent("cashRegister"),
    children: [
      {
        id: "transacciones",
        label: "Transacciones",
        description: "Lo cobrado y lo que falta",
        children: [
          { id: "cobros-hoy", label: "Cobros de hoy" },
          { id: "por-cobrar", label: "Por cobrar" },
        ],
      },
      {
        id: "gastos",
        label: "Gastos",
        children: [
          { id: "gastos-fijos", label: "Fijos" },
          { id: "gastos-variables", label: "Variables" },
        ],
      },
      {
        id: "nomina",
        label: "Nómina",
        children: [
          { id: "nomina-semana", label: "Esta semana" },
          { id: "nomina-historial", label: "Historial" },
        ],
      },
    ],
  },
  { kind: "item", id: "equipo", label: "Equipo", icon: iconComponent("mustache") },
  { kind: "item", id: "metricas", label: "Métricas", icon: iconComponent("analytics") },

  { kind: "group", label: "Atención" },
  { kind: "item", id: "frontdesk", label: "Front Desk", icon: iconComponent("barberChair") },
  { kind: "item", id: "reserva", label: "Reserva en línea", icon: iconComponent("calendarAdd"), badge: "Nuevo" },
];

/** Un registro del producto tal y como lo lista la búsqueda general. */
export interface SearchRecord {
  id: string;
  title: string;
  /** Contexto que se lee tras el título: tipo, estado, cifras. */
  meta: readonly string[];
  /** Ruta a la que lleva; el shell la entrega en `onNavigate`. */
  path?: string;
}

/**
 * Registros de demostración para la búsqueda general del shell. Una app real
 * los sustituye por los suyos con `config.search`, igual que hace con las
 * notificaciones (ver docs/API_CONTRACT.md).
 */
export const SEARCH_RECORDS: readonly SearchRecord[] = [
  { id: "cliente-santiago", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Chapinero"] },
  { id: "cliente-andres", title: "Andrés Gómez", meta: ["cliente", "Viene cada 3 semanas"] },
  { id: "barbero-mateo", title: "Mateo Vargas", meta: ["barbero", "6 citas hoy"] },
  { id: "cita-julian", title: "Julián Ríos · Fade", meta: ["cita", "Sáb 10:30 a. m.", "Con Mateo"] },
  { id: "servicio-barba", title: "Corte + barba", meta: ["servicio", "60 min", "$ 60.000"] },
  { id: "producto-cera", title: "Cera mate", meta: ["producto", "$ 18.000"] },
];

/** Un destino de la navegación, con su ruta legible y su ruta de app. */
export interface NavigationPath {
  id: string;
  /** `["Clientes", "Seguimiento"]` se lee «Clientes › Seguimiento». */
  path: readonly string[];
  route?: string;
}

/**
 * Aplana el árbol de navegación en destinos para la búsqueda general.
 *
 * Solo entra lo que de verdad lleva a algún sitio: una raíz con hijos
 * despliega en vez de navegar, así que aporta sus hijos pero no a sí misma.
 */
export function navigationPaths(tree: readonly NavEntry[]): readonly NavigationPath[] {
  const destinations: NavigationPath[] = [];
  for (const entry of tree) {
    if (entry.kind !== "item") continue;
    if (!entry.children?.length) {
      destinations.push({ id: entry.id, path: [entry.label], route: entry.path });
      continue;
    }
    for (const child of entry.children) {
      if (!child.children?.length) {
        destinations.push({ id: child.id, path: [entry.label, child.label], route: child.path });
        continue;
      }
      for (const leaf of child.children) {
        destinations.push({ id: leaf.id, path: [entry.label, child.label, leaf.label], route: leaf.path });
      }
    }
  }
  return destinations;
}

/**
 * El espacio de trabajo activo: una empresa, una sucursal, una sede… El shell
 * no decide cuál de esas cosas es —lo dice `ShellConfig.workspaceLabels`—, solo
 * sabe pintarlo y cambiarlo.
 */
export interface Company {
  id: string;
  name: string;
  /** Single-letter mark when there is no logo. */
  initial: string;
  /** Color de la marca. Sin él, la marca usa el color del tema. */
  bg?: string;
  /** Whether the mark renders the Google logo instead of the initial. */
  isGoogle?: boolean;
  /** Plan contratado; lo muestra el submenú de cambio de empresa. */
  plan?: string;
  /**
   * La línea que se lee bajo el nombre. Sin ella se cae al número de
   * personas de `licenses`, que no toda instalación tiene: una sucursal se
   * describe por su dirección, no por su plan.
   */
  meta?: string;
  /** Consumo contratado; solo lo pintan los productos que venden licencias. */
  licenses?: readonly [number, number];
  credits?: readonly [number, number];
}

/** Varias barberías en una sola cuenta: `licenses` son cupos de barbero y `credits`, los de Clipper. */
export const COMPANIES: readonly Company[] = [
  { id: "poste", name: "Barbería El Poste", initial: "EP", bg: "#2E6BFF", plan: "Empresa", licenses: [28, 30], credits: [25000, 45000] },
  { id: "navaja", name: "La Navaja", initial: "LN", bg: "#7A5AF8", plan: "Crecimiento", licenses: [8, 10], credits: [4200, 10000] },
  { id: "corte", name: "El Corte", initial: "EC", bg: "#E0457B", plan: "Empresa", licenses: [12, 15], credits: [18500, 20000] },
  { id: "filo", name: "Filo y Estilo", initial: "FE", bg: "#0F766E", plan: "Esencial", licenses: [4, 5], credits: [1900, 5000] },
];

export const COMPANY_MENU_LINKS: readonly string[] = [
  "Equipo",
  "Personalización",
  "Sucursales",
  "Datos de la barbería",
  "Roles y permisos",
];

/**
 * Un ajuste de la plataforma. No es navegación de producto: es lo que se
 * configura una vez y no se visita a diario, así que vive en su propio menú
 * de la cabecera y no en el árbol del sidebar.
 */
export interface SettingsItem {
  id: string;
  label: string;
  /** Una línea de qué se ajusta ahí; la muestra la página de configuración. */
  description?: string;
  /** Ruta de la app; el shell la entrega en `onNavigate`. */
  path?: string;
  /** `danger` para lo irreversible (eliminar la cuenta). */
  tone?: "default" | "danger";
}

export interface SettingsGroup {
  id: string;
  label: string;
  /** El glifo de la fila que abre el grupo en el menú de la marca. */
  icon?: GlyphIcon;
  items: readonly SettingsItem[];
}

/** Ajustes de demostración; la app real inyecta los suyos vía `ShellConfig.settings`. */
export const SETTINGS_GROUPS: readonly SettingsGroup[] = [
  {
    id: "cuenta",
    label: "Configuración de la cuenta",
    items: [
      { id: "datos-barberia", label: "Datos de la barbería", description: "Nombre, identificación y zona horaria." },
      { id: "facturacion", label: "Facturación", description: "Tu plan, tus facturas y los datos de cobro." },
      { id: "personalizacion", label: "Personalización", description: "Marca, colores y correos a tus clientes." },
    ],
  },
  {
    id: "equipo",
    label: "Equipo",
    items: [
      { id: "permisos", label: "Permisos", description: "Qué puede hacer cada rol." },
      { id: "horarios", label: "Horario de trabajo", description: "Los turnos de cada barbero y los festivos." },
    ],
  },
  {
    id: "notificaciones",
    label: "Notificaciones",
    items: [{ id: "recordatorios", label: "Recordatorios", description: "Qué avisos se envían y a quién." }],
  },
];

export interface NotificationItem {
  title: string;
  description: string;
  date: string;
  /** Con id, la campana usa `unread` en vez de marcar las dos primeras como nuevas (datos de demo). */
  id?: string;
  unread?: boolean;
  tone?: "info" | "warning" | "negative" | "positive";
  /** Abrir lo que lo causó (la cita, la caja, el producto). */
  onSelect?: () => void;
  /** Lo que se hace desde el aviso sin abrir nada (llamar, reintentar). */
  actions?: readonly { id: string; label: string; onSelect: () => void }[];
}

export const NOTIFICATIONS: readonly NotificationItem[] = [
  { title: "Citas sin confirmar", description: "7 citas de mañana todavía no confirman.", date: "Hoy, 9:12 a. m." },
  { title: "Caja sin cerrar", description: "La caja de ayer en Usaquén quedó abierta con $ 410.000.", date: "Ayer, 8:30 p. m." },
  { title: "Reseña nueva", description: "Andrés Gómez calificó su visita con 5 de 5.", date: "14 dic, 11:05 a. m." },
  { title: "Nómina por aprobar", description: "La semana del 8 al 14 de diciembre está lista.", date: "14 dic, 8:00 a. m." },
  { title: "Producto por agotarse", description: "Quedan 2 unidades de cera mate en Chapinero.", date: "13 dic, 5:20 p. m." },
  { title: "Reserva en línea", description: "Julián Ríos agendó fade con Mateo para el sábado.", date: "12 dic, 10:15 a. m." },
  { title: "Ausencia pendiente", description: "Daniela Osorio pidió libre el viernes.", date: "11 dic, 9:00 a. m." },
  { title: "Cumpleaños de la semana", description: "4 clientes cumplen años. Envíales su saludo.", date: "10 dic, 7:45 a. m." },
];

export interface NewsItem {
  title: string;
  description: string;
  isNew?: boolean;
}

export const NEWS_ITEMS: readonly NewsItem[] = [
  { title: "Reserva en línea", description: "Tus clientes agendan solos, con su barbero y su hora.", isNew: true },
  { title: "Clipper en tu agenda", description: "Pregúntale por huecos, ventas o clientes que no vuelven sin salir de la pantalla.", isNew: true },
  { title: "Recordatorios de cita", description: "Envía un mensaje el día anterior y baja las inasistencias." },
  { title: "Modo oscuro", description: "Actívalo en Personalización, en el menú lateral." },
  { title: "Exportar la nómina", description: "Descarga la semana de cada barbero en .xlsx." },
];

export interface ChatHistoryItem {
  id: string;
  title: string;
  /** Sin leer (llegó respuesta y no se miró) o pensando (el agente sigue escribiendo). */
  status?: "read" | "unread" | "thinking";
}

export interface ChatHistoryGroup {
  label: string;
  items: readonly ChatHistoryItem[];
}

export const CHAT_HISTORY: readonly ChatHistoryGroup[] = [
  {
    label: "Hoy",
    items: [
      { id: "huecos", title: "Huecos libres de mañana", status: "unread" },
      { id: "ventas", title: "Ventas de la semana por barbero" },
    ],
  },
  {
    label: "Ayer",
    items: [
      { id: "ausentes", title: "Clientes que no vuelven" },
      { id: "martes", title: "Mensaje para llenar el martes" },
    ],
  },
  {
    label: "Últimos 7 días",
    items: [
      { id: "gastos", title: "Gastos de noviembre" },
      { id: "resenas", title: "Reseñas de Usaquén" },
      { id: "nomina", title: "Comisiones de la semana" },
    ],
  },
];

export const AGENT_SUGGESTIONS: readonly string[] = [
  "¿Qué clientes no vuelven desde hace más de 45 días?",
  "Resume las ventas de la semana por barbero.",
  "¿Qué huecos quedan mañana en Chapinero?",
  "Prepara un mensaje para los que faltaron este mes.",
];

/**
 * Un rol que la persona puede asumir. No es un permiso: es la vista de la
 * plataforma que se está mirando. Quien administra necesita ver lo que ve un
 * barbero o recepción sin cerrar sesión ni pedir una cuenta de prueba.
 */
export interface UserRoleOption {
  id: string;
  label: string;
  /** Una línea de qué cambia al asumirlo. */
  description: string;
  /**
   * Icono opcional del rol, para reconocerlo sin leer. El shell no sabe qué
   * roles existen en cada producto, así que lo trae la app con los suyos.
   */
  icon?: React.ComponentType<{ className?: string }>;
}

/** Roles de demostración; la app real inyecta los suyos vía `ShellConfig.roles`. */
export const USER_ROLES: readonly UserRoleOption[] = [
  { id: "owner", label: "Dueño", description: "Todas las sucursales y sus números.", icon: Crown },
  { id: "admin", label: "Administrador", description: "Su sucursal: agenda, equipo y caja.", icon: ShieldCheck },
  { id: "recepcion", label: "Recepción", description: "La agenda del día y los cobros.", icon: ConciergeBell },
  { id: "barbero-comision", label: "Barbero de comisión", description: "Sus citas y la comisión de cada servicio.", icon: Scissors },
  { id: "barbero-renta", label: "Barbero de renta", description: "Sus citas y la renta de su silla.", icon: Armchair },
];

/** Persona de demostración; la app real inyecta la suya vía `ShellConfig.user`. */
export const CURRENT_USER = {
  name: "Camilo Restrepo",
  email: "camilo.restrepo@ejemplo.com",
  role: "Dueño",
};

/** Shared AI gradient used by the shell (segmented thumb, agent send button, ad icon). */
export const AI_GRADIENT =
  "linear-gradient(135deg, var(--color-ai-stop-1) 0%, var(--color-ai-stop-2) 38%, var(--color-ai-stop-3) 72%, var(--color-ai-stop-5) 100%)";
