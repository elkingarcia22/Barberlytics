import type { MediaItem } from "~/vaho/media";
import type { TemplateGroup } from "~/vaho/templates";

/** Las mismas fotos de trabajos que usa la demo web (`src/mocks/media.ts`). */
const photo = (id: string) => `https://images.unsplash.com/${id}?w=600&h=750&fit=crop&auto=format&q=70`;

export const PHOTOS: readonly MediaItem[] = [
  { id: "1", src: photo("photo-1647140655214-e4a2d914971f"), alt: "Corte degradado bajo", title: "Corte degradado bajo", meta: "3 dic · Andrés Gómez" },
  { id: "2", src: photo("photo-1648221122323-572c13a31663"), alt: "Barba perfilada", title: "Barba perfilada", meta: "4 dic · Andrés Gómez" },
  { id: "3", src: photo("photo-1672642150228-3fcd5826ec26"), alt: "Corte clásico con raya", title: "Corte clásico con raya", meta: "5 dic · Andrés Gómez" },
  { id: "4", src: photo("photo-1593702275687-f8b402bf1fb5"), alt: "Corte con textura", title: "Corte con textura", meta: "6 dic · Andrés Gómez" },
  { id: "5", src: photo("photo-1599011176306-4a96f1516d4d"), alt: "Barba completa", title: "Barba completa", meta: "7 dic · Andrés Gómez" },
  { id: "6", src: photo("photo-1567894340315-735d7c361db0"), alt: "Corte corto a tijera", title: "Corte corto a tijera", meta: "8 dic · Andrés Gómez" },
];

export const TEMPLATE_GROUPS: readonly TemplateGroup[] = [
  {
    id: "loyalty",
    label: "Para que vuelvan",
    description: "Paquetes y membresías",
    templates: [
      {
        id: "frecuente",
        label: "Cliente frecuente",
        name: "Cliente frecuente",
        description: "Cada cinco visitas, la sexta va por la casa.",
        meta: "3 reglas · 1 mes",
        icon: "star",
        tone: "primary",
        featured: true,
        pitch: "Es la que más usan las barberías como la tuya.",
        items: [
          { label: "Cuenta las visitas", weight: 5, hint: "Suma una con cada cita cobrada" },
          { label: "Avisa en la cuarta", weight: 3, hint: "Un mensaje al salir" },
          { label: "Regala la sexta", weight: 2 },
        ],
      },
      { id: "paquete", label: "Paquete de cortes", name: "Paquete de cuatro cortes", description: "Paga tres y lleva cuatro.", meta: "4 cortes · 3 meses", icon: "scissors", tone: "positive", items: [{ label: "Corte clásico", weight: 4 }, { label: "Lavado", weight: 1 }] },
    ],
  },
  {
    id: "messages",
    label: "Mensajes",
    templates: [
      { id: "volver", label: "Te extrañamos", name: "Mensaje a quien dejó de venir", description: "Invita a volver después de 45 días.", meta: "1 mensaje", icon: "chat", tone: "info", items: [{ label: "Saludo", weight: 2 }, { label: "Enlace para reservar", weight: 3 }] },
      { id: "cumple", label: "Cumpleaños", name: "Saludo de cumpleaños", description: "Un mensaje el día de su cumpleaños.", meta: "1 mensaje", icon: "award", tone: "warning", items: [{ label: "Saludo", weight: 3 }, { label: "Regalo", weight: 2 }] },
    ],
  },
];
