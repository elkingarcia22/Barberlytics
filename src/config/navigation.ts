import { ClipperIcon } from "@/components/ai-interaction";
import { Home } from "@/icons/glyphs/Home";
import { GraduationCap } from "@/icons/glyphs/GraduationCap";
import { Activity } from "@/icons/glyphs/Activity";
import { Database } from "@/icons/glyphs/Database";
import { ClipboardList } from "@/icons/glyphs/ClipboardList";
import { Users } from "@/icons/glyphs/Users";
import { Layers } from "@/icons/glyphs/Layers";
import { Book } from "@/icons/glyphs/Book";
import { Building2 } from "@/icons/glyphs/Building2";
import { BookOpen } from "@/icons/glyphs/BookOpen";
import { Stethoscope } from "@/icons/glyphs/Stethoscope";
import { PieChart } from "@/icons/glyphs/PieChart";
import { Target } from "@/icons/glyphs/Target";
import { BarChart } from "@/icons/glyphs/BarChart";
import { FileText } from "@/icons/glyphs/FileText";
import { LayoutList } from "@/icons/glyphs/LayoutList";
import { FilePlus } from "@/icons/glyphs/FilePlus";
import { LineChart } from "@/icons/glyphs/LineChart";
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
    label: "Inicio",
    icon: Home,
    path: "/",
    description: "Vista general de tu plataforma",
    breadcrumbs: ["Plataforma", "Inicio"],
  },
  {
    id: "learning",
    label: "Aprendizaje",
    icon: GraduationCap,
    path: "/learning",
    description: "Gestión de programas y cursos",
    breadcrumbs: ["Plataforma", "Aprendizaje"],
    tabs: [
      { id: "courses", label: "Cursos" },
      { id: "tracks", label: "Rutas de aprendizaje" },
      { id: "content", label: "Contenido" },
    ],
    submenu: [
      { icon: Home, text: "Inicio" },
      { icon: ClipperIcon, text: "Modo estudio IA" },
      { icon: Book, text: "Catálogo" },
      { icon: Building2, text: "U. Corporativa" },
      { icon: BookOpen, text: "Zona de estudio" },
    ]
  },
  {
    id: "diagnostics",
    label: "Diagnóstico",
    icon: Activity,
    path: "/diagnostics",
    description: "Evaluaciones y diagnósticos iniciales",
    breadcrumbs: ["Plataforma", "Diagnóstico"],
    tabs: [
      { id: "results", label: "Resultados" },
      { id: "history", label: "Historial" },
    ],
    submenu: [
      { icon: Stethoscope, text: "Diagnostico" }
    ]
  },
  {
    id: "performance",
    label: "Desempeño",
    icon: Database,
    path: "/performance",
    description: "Métricas de rendimiento y KPIs",
    breadcrumbs: ["Plataforma", "Desempeño"],
    submenu: [
      { icon: PieChart, text: "Evaluaciones 360" },
      { icon: Target, text: "Objetivos" },
      { icon: BarChart, text: "Métricas" },
      { icon: FileText, text: "Reportes" },
    ]
  },
  {
    id: "surveys",
    label: "Encuestas",
    icon: ClipboardList,
    path: "/surveys",
    description: "Gestión de encuestas de clima y satisfacción",
    breadcrumbs: ["Plataforma", "Encuestas"],
  },
  {
    id: "users",
    label: "Usuarios",
    icon: Users,
    path: "/users",
    description: "Quién entra a la plataforma y con qué permisos",
    breadcrumbs: ["Administración", "Usuarios"],
  },
  {
    id: "tasks",
    label: "Tareas",
    icon: Layers,
    path: "/tasks",
    description: "Gestión de tareas y planes de acción",
    breadcrumbs: ["Plataforma", "Tareas"],
    submenu: [
      { icon: LayoutList, text: "Tareas" },
      { icon: Layers, text: "Planes" },
      { icon: FilePlus, text: "Plantillas" },
      { icon: LineChart, text: "Seguimiento" },
    ]
  },
]
