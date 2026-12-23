import { Crown } from "@/icons/glyphs/Crown";
import { Armchair } from "@/icons/glyphs/Armchair";
import { ConciergeBell } from "@/icons/glyphs/ConciergeBell";
import { Scissors } from "@/icons/glyphs/Scissors";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import { iconComponent } from "@/icons";
import type { ShellConfigOverrides } from "@/components/app-shell";
import type {
  ChatHistoryGroup,
  Company,
  NavEntry,
  NewsItem,
  NotificationItem,
  SettingsGroup,
  UserRoleOption,
} from "@/components/app-shell/appShellData";

/**
 * Los datos de barbería con los que las muestras montan el marco: menú, sucursales, cuenta, avisos y
 * búsqueda. Entran por `ShellFrame`; la app real inyecta los suyos por `ShellConfig`.
 */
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

export const USER_ROLES: readonly UserRoleOption[] = [
  { id: "owner", label: "Dueño", description: "Todas las sucursales y sus números.", icon: Crown },
  { id: "admin", label: "Administrador", description: "Su sucursal: agenda, equipo y caja.", icon: ShieldCheck },
  { id: "recepcion", label: "Recepción", description: "La agenda del día y los cobros.", icon: ConciergeBell },
  { id: "barbero-comision", label: "Barbero de comisión", description: "Sus citas y la comisión de cada servicio.", icon: Scissors },
  { id: "barbero-renta", label: "Barbero de renta", description: "Sus citas y la renta de su silla.", icon: Armchair },
];

export const CURRENT_USER = {
  name: "Camilo Restrepo",
  email: "camilo.restrepo@ejemplo.com",
  role: "Dueño",
};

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

const NOTIFICATIONS: readonly NotificationItem[] = [
  { title: "Citas sin confirmar", description: "7 citas de mañana todavía no confirman.", date: "Hoy, 9:12 a. m." },
  { title: "Caja sin cerrar", description: "La caja de ayer en Usaquén quedó abierta con $ 410.000.", date: "Ayer, 8:30 p. m." },
  { title: "Reseña nueva", description: "Andrés Gómez calificó su visita con 5 de 5.", date: "14 dic, 11:05 a. m." },
  { title: "Nómina por aprobar", description: "La semana del 8 al 14 de diciembre está lista.", date: "14 dic, 8:00 a. m." },
  { title: "Producto por agotarse", description: "Quedan 2 unidades de cera mate en Chapinero.", date: "13 dic, 5:20 p. m." },
  { title: "Reserva en línea", description: "Julián Ríos agendó fade con Mateo para el sábado.", date: "12 dic, 10:15 a. m." },
  { title: "Ausencia pendiente", description: "Daniela Osorio pidió libre el viernes.", date: "11 dic, 9:00 a. m." },
  { title: "Cumpleaños de la semana", description: "4 clientes cumplen años. Envíales su saludo.", date: "10 dic, 7:45 a. m." },
];

const NEWS_ITEMS: readonly NewsItem[] = [
  { title: "Reserva en línea", description: "Tus clientes agendan solos, con su barbero y su hora.", isNew: true },
  { title: "Clipper en tu agenda", description: "Pregúntale por huecos, ventas o clientes que no vuelven sin salir de la pantalla.", isNew: true },
  { title: "Recordatorios de cita", description: "Envía un mensaje el día anterior y baja las inasistencias." },
  { title: "Modo oscuro", description: "Actívalo en Personalización, dentro del menú de la marca." },
  { title: "Exportar la nómina", description: "Descarga la semana de cada barbero en .xlsx." },
];

const CHAT_HISTORY: readonly ChatHistoryGroup[] = [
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

const SEARCH_OBJECTS = [
  { id: "cliente-santiago", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Chapinero"] },
  { id: "cliente-andres", title: "Andrés Gómez", meta: ["cliente", "Viene cada 3 semanas"] },
  { id: "barbero-mateo", title: "Mateo Vargas", meta: ["barbero", "6 citas hoy"] },
  { id: "cita-julian", title: "Julián Ríos · Fade", meta: ["cita", "Sáb 10:30 a. m.", "Con Mateo"] },
  { id: "servicio-barba", title: "Corte + barba", meta: ["servicio", "60 min", "$ 60.000"] },
  { id: "producto-cera", title: "Cera mate", meta: ["producto", "$ 18.000"] },
].map((record) => ({ ...record, onSelect: () => undefined }));

/** El marco de una barbería: lo que `ShellFrame` pone salvo que la muestra diga otra cosa. */
export const SHOP_SHELL: ShellConfigOverrides = {
  user: CURRENT_USER,
  navigation: NAV_TREE,
  notifications: NOTIFICATIONS,
  news: NEWS_ITEMS,
  roles: USER_ROLES,
  companies: COMPANIES,
  companyMenuLinks: COMPANY_MENU_LINKS,
  settings: SETTINGS_GROUPS,
  chatHistory: CHAT_HISTORY,
  search: { objects: SEARCH_OBJECTS },
};
