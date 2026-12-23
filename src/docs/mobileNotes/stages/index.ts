import type { ComponentType } from "react";
import { PartsStage, SummaryStage, WideTableStage } from "./DashboardStages";
import { DragStage, SlotStage, TapStage, TrackpadStage } from "./CursorStages";
import { EntranceStage, FollowStage, LessMotionStage, LoadingStage, ScreensStage } from "./MotionStages";
import { ListRadiusStage, ShadowStage, SheetRadiusStage, TouchRadiusStage } from "./RadiusStages";
import { ReaderStage } from "./ReaderStage";
import { ListsStage, MarginStage, RowStage, SafeAreaStage, TouchStage } from "./SpacingStages";
import type { StageProps } from "./sides";
import { stepsStage } from "./StepsStage";
import { BoldTextStage, LargeTextStage, TruncateStage, TypeScaleStage } from "./TypeStages";

/**
 * Las notas que se entienden mejor con una escena propia que con la pieza: medidas, movimiento, letra, punteros y formas de
 * trabajar. Se eligen con `stage` en la nota; las demás enseñan la pieza real de la web y de la app.
 */
const STAGES = {
  "movimiento.dedo": FollowStage,
  "movimiento.entrada": EntranceStage,
  "movimiento.pantallas": ScreensStage,
  "movimiento.carga": LoadingStage,
  "movimiento.menos": LessMotionStage,
  "espacio.margen": MarginStage,
  "espacio.listas": ListsStage,
  "espacio.tacto": TouchStage,
  "espacio.filas": RowStage,
  "espacio.bordes": SafeAreaStage,
  "radio.tocar": TouchRadiusStage,
  "radio.listas": ListRadiusStage,
  "radio.hojas": SheetRadiusStage,
  "radio.sombras": ShadowStage,
  "letra.escala": TypeScaleStage,
  "letra.grande": LargeTextStage,
  "letra.cortar": TruncateStage,
  "letra.negrita": BoldTextStage,
  "puntero.tocable": TapStage,
  "puntero.arrastrable": DragStage,
  "puntero.agendar": SlotStage,
  "puntero.externo": TrackpadStage,
  "tablero.resumen": SummaryStage,
  "tablero.partes": PartsStage,
  "tablero.ancha": WideTableStage,
  "voz.lector": ReaderStage,
  "flujo.carpeta": stepsStage({
    web: [{ icon: "folderAdd", text: "La raíz del repo" }, { icon: "code", text: "Node 20", code: true }, { icon: "download", text: "npm ci --legacy-peer-deps", code: true }],
    app: [{ icon: "folderAdd", text: "apps/mobile", code: true }, { icon: "code", text: "Node 22", code: true }, { icon: "download", text: "npm ci", code: true }],
  }),
  "flujo.orden": stepsStage({
    web: [{ icon: "search", text: "Buscar en el catálogo" }, { icon: "edit", text: "Construir" }, { icon: "book", text: "Documentar" }],
    app: [{ icon: "book", text: "Leer su investigación" }, { icon: "edit", text: "Construir" }, { icon: "plus", text: "Sumar su demo" }, { icon: "refresh", text: "npm run docs:export", code: true }],
  }),
  "flujo.probar": stepsStage({
    web: [{ icon: "check", text: "npm run verify", code: true }, { icon: "globe", text: "La pantalla a 375 px" }],
    app: [{ icon: "check", text: "npm run verify", code: true }, { icon: "phone", text: "Hojas y teclado, en el teléfono" }, { icon: "volume", text: "Vibración y lector, también" }],
  }),
  "ia.ficha": stepsStage({
    web: [{ icon: "copy", text: "Copiar para IA" }, { icon: "check", text: "Las reglas" }, { icon: "sliders", text: "Las props" }],
    app: [{ icon: "copy", text: "El mismo botón" }, { icon: "code", text: "~/vaho/…", code: true }, { icon: "phone", text: "Qué cambia en la app" }],
  }),
  "ia.habilidad": stepsStage({
    web: [{ icon: "sparkles", text: "documentar-componente", code: true }, { icon: "edit", text: "Pieza, ficha y prueba" }],
    app: [{ icon: "sparkles", text: "construir-pieza-movil", code: true }, { icon: "search", text: "Cómo lo hacen Apple y Material" }, { icon: "edit", text: "Pieza, demo y prueba" }],
  }),
  "ia.pedir": stepsStage({
    web: [{ icon: "chat", text: "«Haz la pantalla de gastos en la web a 375 px»" }, { icon: "globe", text: "Sale en el navegador" }],
    app: [{ icon: "chat", text: "«Haz la pantalla de gastos en la app»" }, { icon: "phone", text: "Sale en iOS y Android" }],
  }),
  "cambio.token": stepsStage({
    web: [{ icon: "palette", text: "Cambia el token" }, { icon: "refresh", text: "Recargas y se ve" }],
    app: [{ icon: "palette", text: "Lee el mismo token" }, { icon: "refresh", text: "npm run docs:export", code: true }, { icon: "phone", text: "Se ve en las fichas" }],
  }),
  "cambio.pieza": stepsStage({
    web: [{ icon: "edit", text: "Cambias su archivo" }, { icon: "book", text: "Lo anotas en su historial" }],
    app: [{ icon: "edit", text: "Cambias el suyo, aparte" }, { icon: "check", text: "Mismo nombre y mismas reglas" }],
  }),
  "cambio.publicar": stepsStage({
    web: [{ icon: "upload", text: "Publicas" }, { icon: "users", text: "Les llega a todos" }],
    app: [{ icon: "upload", text: "Publicas" }, { icon: "download", text: "Cada quien actualiza la app" }, { icon: "clock", text: "Les llega ese día" }],
  }),
} satisfies Readonly<Record<string, ComponentType<StageProps>>>;

export type NoteStageId = keyof typeof STAGES;
export const NOTE_STAGES: Readonly<Record<NoteStageId, ComponentType<StageProps>>> = STAGES;
