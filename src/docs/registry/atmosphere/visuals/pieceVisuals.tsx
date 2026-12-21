import { BarberPiece, BarberScene, type BarberPieceKind, type BarberSceneKind } from "@/components/atmosphere";
import { Spinner } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import type { DocVisual, DocVisualItem } from "../../types";
import { AgendaRows, HeroTitle, LoadingRow, RuleStage } from "./ruleScenes";
import { fromMovement, Pin } from "./shared";
import { BARBER_SCENE_PARTS, BarberPieceInAction, BarberSceneAnatomy, BarberSceneInAction } from "./brandScenes";

/** Las fichas de los objetos del oficio y de las escenas en las que trabajan. */

/* ── BarberPiece ───────────────────────────────────────────────────────────────────────── */

const PIECES: readonly { kind: BarberPieceKind; label: string; note: string }[] = [
  { kind: "scissors", label: "Tijeras", note: "Dan dos cortes y descansan." },
  { kind: "clipper", label: "Máquina", note: "Zumba, con la cuchilla hacia la derecha." },
  { kind: "comb", label: "Peine", note: "Va y viene sobre unos mechones." },
  { kind: "razor", label: "Navaja", note: "Hace la pasada con un destello en la hoja." },
  { kind: "brush", label: "Brocha", note: "Bate la espuma y suelta burbujas." },
  { kind: "chair", label: "Silla", note: "Sube y baja con su pistón." },
  { kind: "spray", label: "Atomizador", note: "Suelta una nube de agua cada poco." },
  { kind: "dryer", label: "Secador", note: "Tres ráfagas salen de la boquilla." },
  { kind: "mirror", label: "Espejo", note: "Un reflejo cruza el cristal." },
  { kind: "towel", label: "Toalla caliente", note: "Suelta vaho." },
  { kind: "lotion", label: "Loción", note: "Tres destellos alrededor del frasco." },
];

const pieceItem = ({ kind, label, note }: (typeof PIECES)[number]): DocVisualItem => ({
  id: kind,
  label,
  note,
  code: `<BarberPiece kind="${kind}" />`,
  render: () => <BarberPiece kind={kind} size={128} />,
});

const PIECE_SIZES = [72, 120, 176] as const;

export const barberPieceVisual: DocVisual = {
  variants: { lead: "Once objetos, cada uno con su gesto. Toca uno.", items: PIECES.map(pieceItem) },
  anatomy: {
    lead: "Tres tintas para todas: el cuerpo de marca, la línea del tema y un gesto.",
    render: () => (
      <div className="relative">
        <BarberPiece kind="brush" size={200} />
        <Pin n={1} className="bottom-8 right-8" />
        <Pin n={2} className="right-8 top-16" />
        <Pin n={3} className="left-12 top-2" />
      </div>
    ),
    marks: ["El cuerpo, en el gradiente de marca del tema.", "La línea y los detalles, en la tinta del texto.", "El gesto: un solo movimiento en bucle."],
  },
  sizes: {
    lead: "`size` es el lado del cuadro; el dibujo escala con él.",
    items: PIECE_SIZES.map((size) => ({ id: String(size), label: String(size), note: size === 176 ? "Por defecto" : size === 120 ? "Varias en fila" : "Lo mínimo para que se lea", render: () => <BarberPiece kind="scissors" size={size} /> })),
  },
  inAction: { lead: "Una sección de la landing: la silla sube y baja junto al titular, sola, como ilustración de la agenda.", render: () => <BarberPieceInAction /> },
  rules: [
    {
      title: "No es un icono",
      bad: { note: "La pieza en el botón: se mueve y no se lee a ese tamaño.", render: () => <Button><BarberPiece kind="scissors" size={24} />Reservar corte</Button> },
      good: { note: "En un botón va ThemaIcon, quieto.", render: () => <Button><ThemaIcon name="scissors" />Reservar corte</Button> },
    },
    {
      title: "En la portada, no en el trabajo",
      bad: { note: "La silla sube y baja sobre la agenda: estorba para leer.", render: () => <RuleStage><AgendaRows /><BarberPiece kind="chair" size={110} className="absolute bottom-0 right-0" /></RuleStage> },
      good: { note: "Sola junto al titular de una portada.", render: () => <RuleStage className="flex flex-col items-center justify-center"><BarberPiece kind="chair" size={100} /><HeroTitle title="Tu silla, siempre ocupada" className="h-auto p-0" /></RuleStage> },
    },
  ],
  checks: [
    { id: "hidden", title: "Es decorado", detail: "Lleva aria-hidden: lo que cuenta tiene que estar en el texto.", code: '<BarberPiece kind="chair" />' },
    { id: "reduced", title: "Quieta con reducir movimiento", detail: "Activa la preferencia: el objeto se ve entero, sin gesto.", code: "prefers-reduced-motion: reduce" },
    { id: "themes", title: "En claro y en oscuro", detail: "El cuerpo y la línea cambian con el tema: mírala en los dos.", code: "--color-brand-gradient-*" },
    { id: "few", title: "Pocas a la vez", detail: "Una junto a un titular, tres como mucho en una fila.", code: "size={120}" },
  ],
  history: [fromMovement("Nace BarberPiece", "Las piezas del oficio de Barberlytics › Movimiento pasan al sistema: once objetos con su gesto.")],
};

/* ── BarberScene ───────────────────────────────────────────────────────────────────────── */

const SCENES: readonly { kind: BarberSceneKind; label: string; note: string }[] = [
  { kind: "pole-wipe", label: "Barrido de poste", note: "Cambiar de pantalla." },
  { kind: "scissor-cut", label: "Corte de tijera", note: "Pasar al siguiente paso." },
  { kind: "razor-swipe", label: "Pasada de navaja", note: "Borrar o limpiar una fila." },
  { kind: "clipper-pass", label: "Pasada de máquina", note: "Cargar o mostrar avance." },
  { kind: "seal-stamp", label: "Sellado", note: "Guardar o confirmar." },
  { kind: "comb-sort", label: "Peinado", note: "Ordenar o filtrar una lista." },
];

export const barberSceneVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Seis acciones, seis herramientas. Toca una.",
    items: SCENES.map(({ kind, label, note }) => ({ id: kind, label, note, code: `<BarberScene kind="${kind}" />`, render: () => <BarberScene kind={kind} /> })),
  },
  anatomy: {
    lead: "El corte de tijera: lo que hay, la línea por donde se corta, la herramienta que lo hace y la acción en texto.",
    render: () => <BarberSceneAnatomy />,
    parts: BARBER_SCENE_PARTS,
    marks: [
      "La tarjeta del paso actual, en dos mitades que se apartan al cortar.",
      "La línea de corte, de puntos en el primario, que se dibuja con clip-path.",
      "Las tijeras, que cruzan de izquierda a derecha y se van.",
      "La acción dicha en texto al lado: la escena es aria-hidden.",
    ],
  },
  inAction: { lead: "«Cómo funciona» en la landing: eliges una acción y solo su escena se mueve, con lo que hace escrito al lado.", hint: "Elige una acción", render: () => <BarberSceneInAction /> },
  rules: [
    {
      title: "No mide un avance",
      bad: { note: "La máquina vuelve a empezar: parece que la carga falló.", render: () => <LoadingRow><div className="w-[110px] shrink-0 overflow-hidden"><BarberScene kind="clipper-pass" className="origin-left scale-50" /></div></LoadingRow> },
      good: { note: "Para esperar está Spinner, con su texto.", render: () => <LoadingRow><Spinner label="Cargando la agenda" /></LoadingRow> },
    },
  ],
  checks: [
    { id: "hidden", title: "La acción también en texto", detail: "Es aria-hidden: escribe al lado lo que cuenta.", code: "<p>Ordena tu lista por última visita</p>" },
    { id: "reduced", title: "Quieta con reducir movimiento", detail: "Activa la preferencia y mira que la escena no se repite.", code: "prefers-reduced-motion: reduce" },
    { id: "narrow", title: "Cabe a 375 px", detail: "Mide 220 × 130 fijos: una por fila en celular.", code: "220 × 130" },
    { id: "one", title: "Una por pantalla", detail: "Fuera de una galería, solo una se mueve a la vez.", code: '<BarberScene kind="seal-stamp" />' },
  ],
  history: [fromMovement("Nace BarberScene", "Las seis escenas de «En transiciones y acciones» pasan al sistema.")],
};
