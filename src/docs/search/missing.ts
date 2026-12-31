import type { KnownAnswer } from "./answers";

/**
 * Lo que la gente busca y Vaho no tiene. Decirlo ahorra la búsqueda: sin esto, «cómo pongo un mapa»
 * mandaba a la pieza que más se parecía. Al crear una de estas piezas, se quita de aquí.
 */
interface MissingPiece extends KnownAnswer {
  /** Las palabras que la nombran. */
  names: RegExp;
  /** Con esto se habla de otra cosa: «mapa de calor» sí existe. */
  except?: RegExp;
}

const NO_PIECE = { kind: "guide", id: "como-usar", section: "donde" } as const;

export const MISSING_PIECES: readonly MissingPiece[] = [
  { id: "no-hay-imprimir", names: /\b(imprim\w*|impres\w*|printer|print|printing)\b/, question: "¿Cómo imprimo algo?", also: "imprimir impresora impresion print recibo pdf", answer: "Vaho no trae una pieza para imprimir. El comprobante de pago lo hace con `window.print()` del navegador, que también guarda en PDF: parte de `src/features/payroll/PayslipPage.tsx`.", route: NO_PIECE },
  { id: "no-hay-qr", names: /\b(qr|codigos? de barras|barcodes?|qrcode)\b/, question: "¿Cómo pongo un código QR?", also: "qr codigo de barras barcode escanear", answer: "Vaho no tiene una pieza de QR ni de código de barras. Pregunta antes de sumar una librería: si hace falta, entra al sistema y queda para todos.", route: NO_PIECE },
  { id: "no-hay-mapa", names: /\b(mapas?|maps?|google maps)\b/, except: /\b(calor|heat|heatmap)\b/, question: "¿Cómo pongo un mapa?", also: "mapa mapas google maps ubicacion direccion", answer: "Vaho no tiene mapas de lugares. Si buscas día por hora con colores, eso es un mapa de calor: `HeatmapChart`.", route: { kind: "component", id: "heatmap-chart" } },
  { id: "no-hay-firma", names: /\b(firmas?|firmar|signatures?|sign here)\b/, question: "¿Cómo pido una firma?", also: "firma firmar signature con el dedo", answer: "Vaho no tiene un campo para firmar con el dedo. Para que alguien acepte algo, usa `Checkbox` con el texto que acepta al lado.", route: { kind: "component", id: "checkbox" } },
  { id: "no-hay-video", names: /\b(videos?|reproductor|player|audios?|musica)\b/, question: "¿Cómo pongo un video?", also: "video audio reproductor musica player", answer: "Vaho no tiene reproductor de video ni de audio. Para fotos: `Gallery` si son muchas, `ThemaCarousel` si pasan de una en una.", route: { kind: "component", id: "gallery" } },
];

/** La pieza que se pide y no existe. `text`: sin tildes y en minúsculas. */
export const missingIn = (text: string): string | undefined => MISSING_PIECES.find(({ names, except }) => names.test(text) && !except?.test(text))?.id;
