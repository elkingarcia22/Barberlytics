import { Home } from "@/icons/glyphs/Home";
import { Calendar } from "@/icons/glyphs/Calendar";
import { Users } from "@/icons/glyphs/Users";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Package } from "@/icons/glyphs/Package";
import { Wallet } from "@/icons/glyphs/Wallet";
import { Receipt } from "@/icons/glyphs/Receipt";
import { UsersRound } from "@/icons/glyphs/UsersRound";
import { ListChecks } from "@/icons/glyphs/ListChecks";
import { Star } from "@/icons/glyphs/Star";
import { Repeat } from "@/icons/glyphs/Repeat";
import { Megaphone } from "@/icons/glyphs/Megaphone";
import type { GlyphIcon } from "@/icons/glyphs";

export interface NavItemConfig {
  id: string
  label: string
  icon: GlyphIcon
  path: string
  description?: string
  breadcrumbs: string[]
  tabs?: { id: string; label: string }[]
  submenu?: { icon: GlyphIcon; text: string }[]
}

export const navigationConfig: NavItemConfig[] = [
  {
    id: "overview",
    label: "Métricas",
    icon: Home,
    path: "/metricas",
    description: "Cómo va tu barbería",
    breadcrumbs: ["Barbería", "Métricas"],
  },
  {
    id: "calendar",
    label: "Calendario",
    icon: Calendar,
    path: "/calendario",
    description: "Las citas de cada barbero",
    breadcrumbs: ["Barbería", "Calendario"],
  },
  {
    id: "clients",
    label: "Clientes",
    icon: Users,
    path: "/clientes",
    description: "Quién viene, cada cuánto y quién no vuelve",
    breadcrumbs: ["Negocio", "Clientes"],
    tabs: [
      { id: "list", label: "Lista" },
      { id: "follow-up", label: "Seguimiento" },
      { id: "retention", label: "Retención" },
    ],
    submenu: [
      { icon: Users, text: "Lista" },
      { icon: ListChecks, text: "Seguimiento" },
      { icon: Repeat, text: "Retención" },
    ]
  },
  {
    id: "loyalty",
    label: "Fidelización",
    icon: Star,
    path: "/fidelizacion",
    description: "Reseñas, momentos y campañas",
    breadcrumbs: ["Negocio", "Fidelización"],
    submenu: [
      { icon: Star, text: "Satisfacción" },
      { icon: Megaphone, text: "Campañas" },
    ]
  },
  {
    id: "services",
    label: "Servicios",
    icon: Scissors,
    path: "/servicios",
    description: "Lo que se agenda, con su precio y su duración",
    breadcrumbs: ["Catálogo", "Servicios"],
  },
  {
    id: "products",
    label: "Productos",
    icon: Package,
    path: "/productos",
    description: "Lo que se vende en la barbería",
    breadcrumbs: ["Catálogo", "Productos"],
  },
  {
    id: "transactions",
    label: "Transacciones",
    icon: Receipt,
    path: "/transacciones",
    description: "Lo cobrado y lo que falta",
    breadcrumbs: ["Dinero", "Transacciones"],
  },
  {
    id: "payroll",
    label: "Nómina",
    icon: Wallet,
    path: "/nomina",
    description: "Lo que gana cada barbero",
    breadcrumbs: ["Dinero", "Nómina"],
  },
  {
    id: "team",
    label: "Equipo",
    icon: UsersRound,
    path: "/usuarios",
    description: "Tus barberos y sus horarios",
    breadcrumbs: ["Barbería", "Equipo"],
  },
]
