import { BarberGlyph, BarberPole, CutLine, Foil, Marquee, RotatingSeal } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { TRADE_WORDS } from "../fixtures";
import { bornWithAtmosphere, MOLDE_ENTRY, Pin, Replay, Swatch } from "./shared";

/**
 * Las fichas de la personalidad del oficio: poste, corte, ticker, glifos, sello y lámina. Todas
 * decorativas: lo que digan tiene que estar también como contenido real.
 */

/* ── BarberPole ────────────────────────────────────────────────────────────────────────── */

export const barberPoleVisual: DocVisual = {
  variants: {
    lead: "El ancho es fijo; el alto lo pone el contenedor. Toca uno.",
    items: [
      { id: "standing", label: "De pie junto al titular", note: "self-stretch: toma el alto del bloque de texto.", code: '<BarberPole className="self-stretch" />', render: () => <div className="flex items-stretch gap-4"><BarberPole className="self-stretch" /><div className="flex flex-col justify-center"><p className="font-heading text-sm font-semibold text-text-primary">Beta privada</p><p className="text-xs text-text-muted">Solo por invitación</p></div></div> },
      { id: "short", label: "Corto", note: "h-24 al lado de un panel pequeño.", code: '<BarberPole className="h-24" />', render: () => <BarberPole className="h-24" /> },
      { id: "tall", label: "Alto", note: "h-32 o más, de columna en la portada.", code: '<BarberPole className="h-32" />', render: () => <BarberPole className="h-32" /> },
    ],
  },
  anatomy: {
    lead: "Tres piezas apiladas; el giro es un solo translateY en bucle sobre las franjas.",
    render: () => (
      <div className="relative flex h-[200px] items-stretch px-10">
        <BarberPole className="self-stretch" />
        <Pin n={1} className="left-16 top-0" />
        <Pin n={2} className="left-16 top-1/2 -translate-y-1/2" />
        <Pin n={3} className="bottom-0 left-16" />
      </div>
    ),
    marks: ["El remate de arriba, dorado.", "El cilindro: franjas del primario, marfil y tinta que suben sin fin.", "El remate de abajo cierra el objeto."],
  },
  checks: [
    { id: "hidden", title: "Es decorado", detail: "Lleva aria-hidden: no lo nombres ni lo uses como indicador.", code: "<BarberPole />" },
    { id: "reduced", title: "Quieto con reducir movimiento", detail: "Activa la preferencia: las franjas dejan de subir.", code: "prefers-reduced-motion: reduce" },
    { id: "narrow", title: "Fuera en pantallas angostas", detail: "A 375 px no hay margen para él.", code: 'className="hidden xl:flex"' },
    { id: "one", title: "Uno por pantalla", detail: "Junto a un titular o a un panel, no en cada tarjeta.", code: "<BarberPole className=\"self-stretch\" />" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("BarberPole", "El poste girando con un translateY en bucle.")],
};

/* ── CutLine ───────────────────────────────────────────────────────────────────────────── */

export const cutLineVisual: DocVisual = {
  variants: {
    lead: "Ocupa el ancho de su contenedor. Se repite para que veas el corte.",
    items: [
      { id: "full", label: "A todo lo ancho", note: "Entre dos secciones grandes.", code: "<CutLine />", render: () => <div className="w-[220px]"><Replay ms={4200}><CutLine /></Replay></div> },
      { id: "column", label: "En una columna", note: "Dentro de una columna de lectura: el corte mide su ancho.", code: '<CutLine className="my-section" />', render: () => <div className="w-[140px]"><Replay ms={4200}><CutLine /></Replay></div> },
    ],
  },
  anatomy: {
    lead: "La línea continua se recorta mientras las tijeras pasan; debajo queda la de puntos.",
    render: () => (
      <div className="relative w-full max-w-md px-4 py-8">
        <Text size="xs" tone="muted">01 · Quién eres aquí</Text>
        <Replay ms={4200}><CutLine /></Replay>
        <Text size="xs" tone="muted">02 · El camino</Text>
        <Pin n={1} className="left-[30%] top-6" />
        <Pin n={2} className="right-[20%] top-6" />
        <Pin n={3} className="left-2 top-[45%]" />
      </div>
    ),
    marks: ["La línea de puntos, lo que queda después del corte.", "La continua, recortada con clip-path hasta donde llegan las tijeras.", "Las tijeras, que viajan con transform hasta el ancho medido."],
  },
  checks: [
    { id: "hidden", title: "No es un separador semántico", detail: "Es aria-hidden: si la estructura necesita un hr, usa Separator.", code: "<CutLine />" },
    { id: "reduced", title: "Ya cortada con reducir movimiento", detail: "Activa la preferencia: aparece en su estado final, sin tijeras viajando.", code: "prefers-reduced-motion: reduce" },
    { id: "fold", title: "Bajo el pliegue", detail: "Arranca al entrar en pantalla; encima del pliegue nadie lo ve.", code: "<Section />\n<CutLine />" },
    { id: "air", title: "Con aire", detail: "Espacio arriba y abajo; nunca dentro de una card o una lista.", code: 'className="my-section"' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("CutLine", "Tijeras que convierten la línea continua en línea de puntos.")],
};

/* ── Marquee ───────────────────────────────────────────────────────────────────────────── */

const CRAFT_WORDS = ["Fade", "Taper", "Navaja", "Barba", "Perfilado"] as const;
const BUSINESS_WORDS = ["Agenda", "Cierre de caja", "Comisiones", "Retención"] as const;

export const marqueeVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El vocabulario y el ritmo cambian; la forma no. Pasa el cursor: se pausa.",
    items: [
      { id: "craft", label: "Oficio", note: "Palabras del corte, 48 s por vuelta.", code: '<Marquee items={["Fade", "Taper", "Navaja", …]} />', render: () => <Marquee items={CRAFT_WORDS} className="w-full" /> },
      { id: "business", label: "Negocio", note: "Lo que hace la plataforma.", code: '<Marquee items={["Agenda", "Cierre de caja", …]} />', render: () => <Marquee items={BUSINESS_WORDS} className="w-full" /> },
      { id: "mixed", label: "Mezclado y más lento", note: "duration={72} con todo el vocabulario.", code: "<Marquee items={TRADE_WORDS} duration={72} />", render: () => <Marquee items={TRADE_WORDS} duration={72} className="w-full" /> },
    ],
  },
  anatomy: {
    lead: "Una pista duplicada que se desliza sin costura entre dos bordes finos.",
    render: () => (
      <div className="relative w-full max-w-lg py-6">
        <Marquee items={CRAFT_WORDS} />
        <Pin n={1} className="left-1/2 top-3" />
        <Pin n={2} className="left-[30%] top-1/2 -translate-y-1/2" />
        <Pin n={3} className="left-1 top-1/2 -translate-y-1/2" />
      </div>
    ),
    marks: ["Los bordes de arriba y abajo lo separan de los bloques vecinos.", "Cada palabra lleva su rombo del primario.", "Los extremos se funden con el fondo."],
  },
  checks: [
    { id: "hidden", title: "Lo que dice, también en el contenido", detail: "Es aria-hidden: el lector de pantalla no lo oye.", code: "<Marquee items={…} />" },
    { id: "focus", title: "Nada que enfocar", detail: "Sin enlaces ni botones dentro: no recibe foco.", code: "items: string[]" },
    { id: "reduced", title: "Lista fija con reducir movimiento", detail: "Activa la preferencia: las palabras envuelven y no se mueven.", code: "prefers-reduced-motion: reduce" },
    { id: "pause", title: "Se pausa al pasar el puntero", detail: "Compruébalo: quien quiere leer una palabra puede pararlo.", code: ".marquee:hover" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Marquee", "El ticker del vocabulario del oficio, bajo la portada de la landing.")],
};

/* ── BarberGlyph ───────────────────────────────────────────────────────────────────────── */

export const barberGlyphVisual: DocVisual = {
  variants: {
    lead: "Dos glifos, siempre a muy baja opacidad. Toca uno.",
    items: [
      { id: "razor", label: "razor", note: "La navaja abierta, en la esquina de una sección.", code: '<BarberGlyph kind="razor" rotate={-8} className="… opacity-[0.05]" />', render: () => <Swatch><BarberGlyph kind="razor" rotate={-8} className="absolute -bottom-6 -left-10 w-[16rem] text-text-primary opacity-[0.1]" /><Over title="El acuerdo" /></Swatch> },
      { id: "comb", label: "comb", note: "El peine, cruzando el borde de arriba.", code: '<BarberGlyph kind="comb" rotate={4} className="… text-primary opacity-[0.08]" />', render: () => <Swatch><BarberGlyph kind="comb" rotate={4} className="absolute -right-8 -top-2 w-[14rem] text-primary opacity-[0.15]" /><Over title="El camino" /></Swatch> },
      { id: "floating", label: "Flotando", note: "floating: se mece 14 s sobre su inclinación.", code: '<BarberGlyph kind="razor" floating rotate={-8} />', render: () => <Swatch><BarberGlyph kind="razor" floating rotate={-8} className="absolute -bottom-6 -left-10 w-[16rem] text-text-primary opacity-[0.1]" /><Over title="Lo que ponemos" /></Swatch> },
    ],
  },
  checks: [
    { id: "hidden", title: "Textura, no contenido", detail: "Siempre aria-hidden y sin puntero; no lo uses de icono.", code: "<BarberGlyph kind=\"razor\" />" },
    { id: "opacity", title: "Entre 4 % y 10 %", detail: "Si se lee como dibujo, compite con el texto.", code: 'className="opacity-[0.05]"' },
    { id: "reduced", title: "Quieto con reducir movimiento", detail: "Con floating, activa la preferencia y mira que deja de mecerse.", code: "prefers-reduced-motion: reduce" },
    { id: "wide", title: "Solo en pantallas anchas", detail: "A 375 px se esconde.", code: 'className="hidden lg:block"' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("BarberGlyph", "Peine y navaja en línea con currentColor, detrás de las secciones.")],
};

function Over({ title }: { title: string }) {
  return <div className="relative flex h-full items-center justify-end p-3"><p className="font-heading text-sm font-semibold text-text-primary">{title}</p></div>;
}

/* ── RotatingSeal ──────────────────────────────────────────────────────────────────────── */

export const rotatingSealVisual: DocVisual = {
  variants: {
    lead: "El anillo gira alrededor de lo que pongas en el centro. Toca uno.",
    items: [
      { id: "default", label: "Membresía", note: "El texto y la flecha del logo por defecto.", code: "<RotatingSeal />", render: () => <RotatingSeal size={112} /> },
      { id: "cohort", label: "Cohorte", note: "Un número en el centro.", code: '<RotatingSeal text="Cohorte 02 · Cupos abiertos ·">02</RotatingSeal>', render: () => <RotatingSeal text="Cohorte 02 · Cupos abiertos ·" size={112}><span className="font-heading text-xl font-semibold text-text-primary">02</span></RotatingSeal> },
      { id: "icon", label: "Con icono", note: "Un icono del registro en el centro.", code: '<RotatingSeal text="Barbería fundadora · Bogotá ·"><ThemaIcon name="scissors" /></RotatingSeal>', render: () => <RotatingSeal text="Barbería fundadora · Bogotá ·" size={112}><ThemaIcon name="scissors" size="lg" tone="primary" /></RotatingSeal> },
    ],
  },
  sizes: {
    lead: "`size` en px; el texto y el centro escalan con él.",
    items: [
      { id: "96", label: "96", note: "Junto a un titular corto", render: () => <RotatingSeal size={96} /> },
      { id: "128", label: "128", note: "Por defecto, en la portada", render: () => <RotatingSeal size={128} /> },
      { id: "160", label: "160", note: "Invitación a pantalla completa", render: () => <RotatingSeal size={160} /> },
    ],
  },
  anatomy: {
    lead: "Un texto sobre un círculo, un aro fino y la pieza del centro.",
    render: () => (
      <div className="relative">
        <RotatingSeal size={160} />
        <Pin n={1} className="-right-2 top-4" />
        <Pin n={2} className="-left-3 bottom-8" />
        <Pin n={3} className="left-1/2 top-1/2 -translate-x-1/2 translate-y-5" />
      </div>
    ),
    marks: ["El texto en el anillo, unos 45 caracteres y terminado en «·».", "El aro fino del primario al 25 %.", "La pieza central: la flecha del logo, un número o un icono."],
  },
  checks: [
    { id: "text", title: "El mensaje también en texto", detail: "El sello es aria-hidden: escribe lo mismo justo debajo.", code: "<p>Beta privada · Solo por invitación</p>" },
    { id: "reduced", title: "Quieto con reducir movimiento", detail: "Activa la preferencia: el anillo deja de girar.", code: "prefers-reduced-motion: reduce" },
    { id: "seam", title: "Sin costura", detail: "Termina el texto en «·» para que la vuelta no se note.", code: 'text="Cohorte 02 · Cupos abiertos ·"' },
    { id: "one", title: "Uno por página", detail: "No es avatar ni botón: no lleva onClick.", code: "<Enter><RotatingSeal /></Enter>" },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("RotatingSeal", "El sello de membresía con el texto girando 36 s por vuelta.")],
};

/* ── Foil ──────────────────────────────────────────────────────────────────────────────── */

export const foilVisual: DocVisual = {
  variants: {
    lead: "Una palabra dentro de un titular grande. Toca uno.",
    items: [
      { id: "em", label: "em", note: "La palabra enfática de la portada.", code: '<Foil as="em">contigo</Foil>', render: () => <Heading level={3}>La entrenamos <Foil as="em">contigo</Foil>.</Heading> },
      { id: "span", label: "span", note: "Por defecto: lámina sin énfasis semántico.", code: "<Foil>este grupo</Foil>", render: () => <Heading level={3}>Se entrena en <Foil>este grupo</Foil>.</Heading> },
      { id: "strong", label: "strong", note: "Cuando la palabra sí es importante.", code: '<Foil as="strong">fundadora</Foil>', render: () => <Heading level={3}>Tu barbería, <Foil as="strong">fundadora</Foil>.</Heading> },
    ],
  },
  checks: [
    { id: "contrast", title: "La palabra se lee sobre el fondo", detail: "La lámina va en el color de marca: mide su contraste en claro y oscuro.", code: "AA · texto grande" },
    { id: "reduced", title: "Sin barrido con reducir movimiento", detail: "Activa la preferencia: la lámina queda quieta.", code: "prefers-reduced-motion: reduce" },
    { id: "size", title: "Sobre un titular grande", detail: "A 14 px la lámina no se ve.", code: "<Heading level={1}>…<Foil /></Heading>" },
    { id: "few", title: "Una o dos palabras por página", detail: "Portada y cierre; nunca un párrafo o un botón.", code: '<Foil as="em">contigo</Foil>' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Foil", "La lámina dorada de la palabra de marca, con el color del tema.")],
};
