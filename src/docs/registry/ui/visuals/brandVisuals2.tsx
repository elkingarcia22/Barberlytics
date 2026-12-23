import { ThemaIcon } from "@/icons";
import { BorderBeam } from "@/components/ui/border-beam";
import { FluidHighlight } from "@/components/ui/fluid-highlight";
import { MagicCard } from "@/components/ui/magic-card";
import { MovingBorderBeam } from "@/components/ui/moving-border-beam";
import type { DocVisual } from "../../types";
import { AnatomyPin, MOLDE_HISTORY } from "./selectionVisuals2";

/**
 * Lo que el molde de Botón añade a las fichas de efectos (BorderBeam, MovingBorderBeam, MagicCard
 * y FluidHighlight): anatomía, estados, teclado, lista propia e historial. `brandVisuals.tsx` lo mezcla.
 */

type Molde = Omit<DocVisual, "variants" | "sizes" | "inAction" | "rules">;

const BRAND_FROM = "hsl(var(--primary))";
const BRAND_TO = "hsl(var(--info))";

/* ── BorderBeam ─────────────────────────────────────────────────────────────────────────── */

export const borderBeamMolde: Molde = {
  anatomy: {
    lead: "Una capa encima de la tarjeta: un cono de color que gira, recortado para que solo se vea en el borde.",
    render: () => (
      <div className="relative w-[240px] rounded-2xl border border-border/60 bg-surface p-4 shadow-card">
        <p className="text-sm font-semibold text-text-primary">Plan Barbería</p>
        <p className="mt-1 text-xs text-text-secondary">El que más eligen las barberías de 2 sucursales.</p>
        <BorderBeam duration={10} colorFrom={BRAND_FROM} colorTo={BRAND_TO} className="motion-reduce:hidden" />
        <AnatomyPin n={1} className="-left-2 -top-2" />
        <AnatomyPin n={2} className="-right-2 top-1/2 -translate-y-1/2" />
        <AnatomyPin n={3} className="-bottom-2 left-1/2 -translate-x-1/2" />
      </div>
    ),
    marks: [
      "El contenedor: relative y con su radio; el haz lo hereda (rounded-[inherit]).",
      "El haz: un cono de colorFrom a colorTo que da una vuelta cada duration segundos.",
      "El grosor (borderWidth): la máscara deja ver solo ese anillo. No recibe clics.",
    ],
  },
  checks: [
    { id: "one", title: "Uno por pantalla", detail: "Solo en lo que se quiere destacar: el plan recomendado, la novedad.", code: '{recommended && <BorderBeam />}' },
    { id: "tokens", title: "Colores del tema", detail: "colorFrom y colorTo con variables; el naranja-violeta por defecto es de la landing.", code: 'colorFrom="hsl(var(--primary))" colorTo="hsl(var(--info))"' },
    { id: "parent", title: "Padre relative con radio", detail: "Sin relative el haz se escapa a la página; sin radio queda en esquinas rectas.", code: '<div className="relative rounded-2xl">' },
    { id: "reduce", title: "Quieto con reduced motion", detail: "El giro no para solo: escóndelo para quien pide menos movimiento.", code: 'className="motion-reduce:hidden"' },
    { id: "meaning", title: "No es el único aviso", detail: "«Recomendado» se dice también en texto; el haz no lo lee nadie.", code: "<Badge>Recomendado</Badge>" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace BorderBeam", body: "El haz que recorre el borde, con colores, ritmo y grosor configurables." },
  ],
};

/* ── MovingBorderBeam ───────────────────────────────────────────────────────────────────── */

function AiPill({ label, duration, done }: { label: string; duration?: number; done?: boolean }) {
  return (
    <div className="relative inline-flex h-9 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium text-text-primary shadow-card">
      {!done && <MovingBorderBeam mode="line" rx={18} ry={18} borderWidth={2} duration={duration} className="motion-reduce:hidden" />}
      <ThemaIcon name={done ? "check" : "sparkles"} className="size-4 text-ai-gradient-start" /> {label}
    </div>
  );
}

export const movingBorderBeamMolde: Molde = {
  anatomy: {
    lead: "Un SVG del tamaño del contenedor: el trazo (o el cometa) viaja por un rectángulo redondeado con rx y ry.",
    render: () => (
      <div className="relative pt-4">
        <div className="relative inline-flex h-10 items-center gap-2 rounded-full bg-surface px-5 text-sm font-medium text-text-primary shadow-card">
          <MovingBorderBeam mode="line" rx={20} ry={20} borderWidth={2} duration={5000} className="motion-reduce:hidden" />
          <ThemaIcon name="sparkles" className="size-4 text-ai-gradient-start" /> Resumir con IA
          <AnatomyPin n={1} className="-left-2 -top-3" />
          <AnatomyPin n={2} className="-right-2 -top-3" />
          <AnatomyPin n={3} className="-bottom-3 left-1/2 -translate-x-1/2" />
        </div>
      </div>
    ),
    marks: [
      "El contenedor: relative, con el mismo radio que rx y ry.",
      "El haz: mode=\"line\" en píldoras anchas, mode=\"glow\" en botones casi cuadrados.",
      "El ritmo: duration en milisegundos; más rápido mientras la IA trabaja.",
    ],
  },
  states: {
    lead: "El haz cuenta qué hace la IA: lento esperando, rápido trabajando, fuera al terminar.",
    items: [
      { id: "idle", label: "Esperando", note: "Una vuelta cada 6 s: está ahí, sin pedir atención.", render: () => <AiPill label="Resumir con IA" duration={6000} /> },
      { id: "working", label: "Trabajando", note: "1,8 s por vuelta mientras resume.", render: () => <AiPill label="Resumiendo…" duration={1800} /> },
      { id: "done", label: "Terminado", note: "Sin haz: ya no hay nada que esperar.", render: () => <AiPill label="Resumen listo" done /> },
    ],
  },
  checks: [
    { id: "ai", title: "Solo para la IA", detail: "El haz dice «esto lo hace Clipper»; en Guardar promete otra cosa.", code: '<MovingBorderBeam /> solo en acciones de IA' },
    { id: "mode", title: "El modo según la forma", detail: "line en píldoras y tarjetas anchas; glow en botones de 40 px.", code: 'mode="line" rx={18} ry={18}' },
    { id: "radius", title: "rx y ry iguales al radio", detail: "Si no coinciden, el trazo corre por fuera del borde.", code: "rounded-full h-9 → rx={18}" },
    { id: "reduce", title: "Quieto con reduced motion", detail: "Escóndelo para quien pide menos movimiento; el icono de IA sigue diciendo lo mismo.", code: 'className="motion-reduce:hidden"' },
    { id: "done", title: "Se va al terminar", detail: "Cuando la IA acaba, se quita el haz.", code: "{state !== \"done\" && <MovingBorderBeam />}" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace MovingBorderBeam", body: "El haz de la IA, con modo cometa para botones de icono y trazo para píldoras." },
  ],
};

/* ── MagicCard ──────────────────────────────────────────────────────────────────────────── */

export const magicCardMolde: Molde = {
  anatomy: {
    lead: "Un botón con forma de tarjeta: borde reservado, contenido corto y el color de elegida.",
    render: () => (
      <div className="relative pt-3">
        <MagicCard isSelected tone="brand" className="w-[220px]" contentClassName="flex-col items-start gap-1.5">
          <span className="tone-reveal-chip relative flex size-8 items-center justify-center rounded-lg"><ThemaIcon name="loyalClients" className="size-4" /></span>
          <span className="text-sm font-semibold">Que vuelvan</span>
          <span className="text-xs text-text-secondary">Clientes que pasaron su ritmo.</span>
        </MagicCard>
        <AnatomyPin n={1} className="-left-2 top-0" />
        <AnatomyPin n={2} className="left-14 top-5" />
        <AnatomyPin n={3} className="right-6 top-[58%]" />
      </div>
    ),
    marks: [
      "El borde de 1,5 px, siempre reservado: al elegirla solo cambia de color, nada salta.",
      "El chip con el icono: toma el tono de la tarjeta.",
      "Título y una línea: lo justo para decidir. Es un <button>: no lleva otro botón dentro.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "lleva el foco a la tarjeta" },
    { key: "Enter / Espacio", does: "la elige" },
  ],
  checks: [
    { id: "role", title: "En grupo, con su rol", detail: "Varias que se excluyen: role=\"radiogroup\" en el padre y role=\"radio\" + aria-checked en cada una.", code: '<MagicCard role="radio" aria-checked={kind === id} />' },
    { id: "selected", title: "Elegida, con isSelected", detail: "El estado lo pinta el componente; no le pongas un borde a mano.", code: "isSelected={kind === id}" },
    { id: "tone", title: "Tono solo si el producto ya lo usa", detail: "Sin tone, la marca. Con tone, el color que esa opción ya tiene.", code: 'tone="positive"' },
    { id: "short", title: "Contenido corto", detail: "Icono, título y una línea; el detalle va en el paso siguiente.", code: '<ThemaIcon name="award" /><span>Cumpleaños</span><span>Un detalle en su semana.</span>' },
    { id: "nested", title: "Nada interactivo dentro", detail: "Es un <button>: un enlace o un botón dentro rompe el foco.", code: "sin <Button> dentro" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace MagicCard", body: "Tarjeta que se elige, con variante de IA y, después, el tono de cada opción." },
  ],
};

/* ── FluidHighlight ─────────────────────────────────────────────────────────────────────── */

const ITEM = "relative z-[1] flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-text-primary outline-none [&_svg]:size-4";

export const fluidHighlightMolde: Molde = {
  anatomy: {
    lead: "Una sola píldora por lista que mide el ítem activo y se desliza hasta él.",
    render: () => (
      <div className="relative w-56 rounded-xl border border-border/60 bg-popover p-1.5 shadow-drawer">
        <FluidHighlight />
        <div className={ITEM}><ThemaIcon name="check" /> Marcar como atendida</div>
        <div className={ITEM} data-highlighted=""><ThemaIcon name="calendar" /> Reagendar</div>
        <div className={ITEM}><ThemaIcon name="send" /> Enviar recordatorio</div>
        <AnatomyPin n={1} className="-left-2 -top-2" />
        <AnatomyPin n={2} className="-right-2 top-[42%]" />
        <AnatomyPin n={3} className="-right-2 bottom-2" />
      </div>
    ),
    marks: [
      "El contenedor: relative; la píldora se mide contra él.",
      "La píldora: sigue al ítem con data-highlighted y solo se desliza si ya estaba visible.",
      "Los ítems: z-[1] y sin fondo propio; un data-variant=\"destructive\" la tiñe de rojo.",
    ],
  },
  checks: [
    { id: "once", title: "Una por lista", detail: "Menús, selects y comandos ya la traen: no montes otra.", code: "<FluidHighlight /> solo en listas propias" },
    { id: "nobg", title: "Los ítems no pintan su hover", detail: "Sin hover:bg ni focus:bg; el único fondo es la píldora.", code: 'className="relative z-[1]"' },
    { id: "focus", title: "Sigue también al teclado", detail: "Marca data-highlighted al enfocar, no solo al pasar el ratón.", code: "onFocus={() => setActive(index)}" },
    { id: "danger", title: "Lo destructivo, en rojo y en texto", detail: "data-variant=\"destructive\" tiñe la píldora; el texto también va en rojo.", code: 'data-variant="destructive"' },
    { id: "relative", title: "Padre relative", detail: "Sin él la píldora se mide contra otro bloque y corta el ítem.", code: '<div className="relative">' },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace FluidHighlight", body: "La píldora compartida de menús, selects y comandos." },
  ],
};
