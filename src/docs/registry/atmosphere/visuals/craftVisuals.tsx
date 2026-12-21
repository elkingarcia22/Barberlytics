import * as React from "react";
import { BarberGlyph, BarberPole, CutLine, Foil, Marquee, RotatingSeal } from "@/components/atmosphere";
import { EmptyState, Spinner } from "@/components/feedback";
import { Heading, Text } from "@/components/typography";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { TRADE_WORDS } from "../fixtures";
import { HeroTitle, LoadingRow, MetricCard, RuleStage } from "./ruleScenes";
import { bornWithAtmosphere, fromMovement, MOLDE_ENTRY, Pin, Replay, Swatch } from "./shared";
import { BarberGlyphAnatomy, BarberGlyphInAction, BarberPoleInAction, CutLineInAction, FoilAnatomy, FoilInAction, MarqueeInAction, RotatingSealInAction } from "./craftScenes";

/**
 * Las fichas de la personalidad del oficio: poste, corte, ticker, glifos, sello y lámina. Todas
 * decorativas: lo que digan tiene que estar también como contenido real.
 */

/* ── BarberPole ────────────────────────────────────────────────────────────────────────── */

const POLE_METRICS = [
  { label: "Ingresos", value: "$1,2 M" },
  { label: "Citas", value: "14" },
] as const;

export const barberPoleVisual: DocVisual = {
  variants: {
    lead: "El ancho es fijo; el alto lo pone el contenedor. Toca uno.",
    items: [
      { id: "standing", label: "De pie junto al titular", note: "self-stretch: toma el alto del bloque de texto.", code: '<BarberPole className="self-stretch" />', render: () => <div className="flex h-32 items-stretch gap-3"><BarberPole className="shrink-0 self-stretch" /><div className="flex flex-col justify-center"><p className="font-heading text-sm font-semibold text-text-primary">Beta privada</p><p className="text-xs text-text-muted">Solo por invitación</p></div></div> },
      { id: "short", label: "Corto", note: "h-24 al lado de un panel pequeño.", code: '<BarberPole className="h-24" />', render: () => <BarberPole className="h-24" /> },
      { id: "tall", label: "Alto", note: "h-32 o más, de columna en la portada.", code: '<BarberPole className="h-32" />', render: () => <BarberPole className="h-32" /> },
    ],
  },
  anatomy: {
    lead: "Metal, vidrio y metal; el giro es un solo translateY en bucle sobre las franjas.",
    render: () => (
      <div className="relative flex h-[200px] items-stretch px-10">
        <BarberPole className="self-stretch" />
        <Pin n={1} className="left-24 top-0" />
        <Pin n={2} className="left-24 top-1/2 -translate-y-1/2" />
        <Pin n={3} className="bottom-0 left-24" />
      </div>
    ),
    marks: ["El remate de arriba: bola, cuello y collar en el gradiente de marca.", "El tubo de vidrio: franjas de marca, tinta y fondo que suben sin fin, con su reflejo.", "El pie, con un resplandor debajo."],
  },
  inAction: { lead: "La sección «Beta privada» de la landing: un solo poste de pie junto al titular. A 375 px se esconde.", render: () => <BarberPoleInAction /> },
  rules: [
    {
      title: "No es un indicador de carga",
      bad: { note: "El poste gira junto a «Cargando»: parece que espera, pero no lo dice.", render: () => <LoadingRow><BarberPole className="h-24" /></LoadingRow> },
      good: { note: "Para esperar está Spinner, con su texto para el lector.", render: () => <LoadingRow><Spinner label="Cargando la agenda" /></LoadingRow> },
    },
    {
      title: "Uno por pantalla",
      bad: { note: "Un poste en cada tarjeta: el objeto se vuelve viñeta.", render: () => <div className="grid w-[260px] grid-cols-2 gap-2">{POLE_METRICS.map((metric) => <div key={metric.label} className="flex items-stretch gap-2"><BarberPole className="self-stretch" /><MetricCard label={metric.label} value={metric.value} className="flex-1" /></div>)}</div> },
      good: { note: "Uno de pie junto al titular; las tarjetas, sin decorado.", render: () => <div className="flex h-32 w-[260px] items-stretch gap-3"><BarberPole className="self-stretch" /><div className="flex flex-1 flex-col gap-2"><p className="font-heading text-sm font-semibold text-text-primary">Beta privada</p><MetricCard label="Barberías dentro" value="24" /></div></div> },
    },
  ],
  checks: [
    { id: "hidden", title: "Es decorado", detail: "Lleva aria-hidden: no lo nombres ni lo uses como indicador.", code: "<BarberPole />" },
    { id: "reduced", title: "Quieto con reducir movimiento", detail: "Activa la preferencia: las franjas dejan de subir.", code: "prefers-reduced-motion: reduce" },
    { id: "narrow", title: "Fuera en pantallas angostas", detail: "A 375 px no hay margen para él.", code: 'className="hidden xl:flex"' },
    { id: "one", title: "Uno por pantalla", detail: "Junto a un titular o a un panel, no en cada tarjeta.", code: "<BarberPole className=\"self-stretch\" />" },
  ],
  history: [fromMovement("Poste de vidrio", "Tubo de vidrio, remates de metal y resplandor. Los colores salen del tema; ya no hay marfil ni tinta fijos. Pasa de 24 a 44 px de ancho."), MOLDE_ENTRY, bornWithAtmosphere("BarberPole", "El poste girando con un translateY en bucle.")],
};

/* ── CutLine ───────────────────────────────────────────────────────────────────────────── */

const CARD_SERVICES = ["Fade bajo · $38.000", "Corte + barba · $55.000", "Cejas · $12.000"] as const;

/** Una tarjeta con tres servicios; `divider` pinta lo que va entre ellos. */
function ServiceCard({ divider }: { divider: (key: string) => React.ReactNode }) {
  return (
    <Card className="flex w-[240px] flex-col gap-2 p-4">
      {CARD_SERVICES.map((service, index) => (
        <React.Fragment key={service}>
          {index > 0 && divider(`divider-${service}`)}
          <p className="text-sm text-text-primary">{service}</p>
        </React.Fragment>
      ))}
    </Card>
  );
}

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
  inAction: { lead: "Entre dos secciones de la landing, con aire arriba y abajo: las tijeras cruzan una vez al entrar en pantalla.", hint: "Se repite para que veas el corte", render: () => <CutLineInAction /> },
  rules: [
    {
      title: "Dentro de una tarjeta va Separator",
      bad: { note: "Tijeras cortando entre servicios: la lista se vuelve espectáculo.", render: () => <ServiceCard divider={(key) => <Replay key={key} ms={4200}><CutLine /></Replay>} /> },
      good: { note: "Separator divide la lista sin llamar la atención.", render: () => <ServiceCard divider={(key) => <Separator key={key} />} /> },
    },
    {
      title: "Con aire",
      bad: { note: "Pegado al texto, el corte no se lee: parece un subrayado.", render: () => <div className="w-[240px]"><Text size="sm" weight="medium">01 · Quién eres aquí</Text><Replay ms={4200}><CutLine /></Replay><Text size="sm" weight="medium">02 · El camino</Text></div> },
      good: { note: "Espacio arriba y abajo: el corte separa dos secciones.", render: () => <div className="w-[240px]"><Text size="sm" weight="medium">01 · Quién eres aquí</Text><div className="my-6"><Replay ms={4200}><CutLine /></Replay></div><Text size="sm" weight="medium">02 · El camino</Text></div> },
    },
  ],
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

const NOTICE_WORDS = ["Hoy cerramos a las 6 p. m.", "Mateo no atiende el sábado", "Sube el precio del Fade"] as const;
const LONG_WORDS = ["La IA que llena los huecos de tu agenda", "Comisiones calculadas solas cada quincena"] as const;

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
  inAction: { lead: "El hero de la landing cierra con el ticker del oficio, a todo lo ancho.", hint: "Pasa el cursor: se pausa", render: () => <MarqueeInAction /> },
  rules: [
    {
      title: "No para avisos",
      bad: { note: "El cierre temprano pasa de largo: nadie lo lee ni lo oye.", render: () => <Marquee items={NOTICE_WORDS} className="w-[260px]" /> },
      good: { note: "Un aviso de verdad va en un Alert, quieto y con su texto.", render: () => <Alert variant="warning" className="w-[260px]"><ThemaIcon name="clock" /><AlertTitle>Hoy cerramos a las 6 p. m.</AlertTitle><AlertDescription>Mueve las citas de la tarde.</AlertDescription></Alert> },
    },
    {
      title: "Palabras cortas",
      bad: { note: "Frases largas: el ticker se vuelve un párrafo que huye.", render: () => <Marquee items={LONG_WORDS} className="w-[260px]" /> },
      good: { note: "Una o dos palabras del oficio, para leer de reojo.", render: () => <Marquee items={CRAFT_WORDS} className="w-[260px]" /> },
    },
  ],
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
  anatomy: {
    lead: "Un trazo en `currentColor` a muy baja opacidad, colocado por el padre y recortado por su borde.",
    render: () => <BarberGlyphAnatomy />,
    marks: [
      "El glifo: la navaja en línea, aria-hidden, sin puntero y entre 4 % y 10 % de opacidad (aquí más fuerte para que se vea).",
      "El borde del contenedor `relative overflow-hidden` la recorta: se lee como algo que sigue fuera.",
      "El contenido, `relative`, del lado limpio de la sección.",
    ],
  },
  inAction: { lead: "La sección «El acuerdo» de la landing: la navaja es textura detrás del texto, casi no se ve.", render: () => <BarberGlyphInAction /> },
  rules: [
    {
      title: "Textura, no ilustración",
      bad: { note: "La navaja hace de dibujo del vacío: se lee como objeto suelto.", render: () => <Card className="flex w-[240px] flex-col items-center gap-1 p-4 text-center"><BarberGlyph kind="razor" className="w-24 text-text-primary" /><p className="text-sm font-semibold text-text-primary">Sin citas hoy</p></Card> },
      good: { note: "El vacío usa EmptyState con su icono del registro.", render: () => <EmptyState icon="appointment" title="Sin citas hoy" className="w-[240px] p-4" /> },
    },
    {
      title: "Entre 4 % y 10 %",
      bad: { note: "Al 50 % el glifo compite con el titular.", render: () => <RuleStage><BarberGlyph kind="razor" rotate={-8} className="absolute -bottom-8 -left-10 w-[16rem] text-text-primary opacity-50" /><HeroTitle title="El acuerdo" /></RuleStage> },
      good: { note: "Al 7 % es textura: se siente, no se mira.", render: () => <RuleStage><BarberGlyph kind="razor" rotate={-8} className="absolute -bottom-8 -left-10 w-[16rem] text-text-primary opacity-[0.07]" /><HeroTitle title="El acuerdo" /></RuleStage> },
    },
  ],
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

const INVITE = "Beta privada · Solo por invitación · Cohorte 01 ·";

/** Una fila de cliente con lo que vaya a la izquierda. */
function ClientRow({ lead }: { lead: React.ReactNode }) {
  return (
    <Card className="flex w-[260px] items-center gap-3 p-3">
      {lead}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-text-primary">Julián Torres</p>
        <p className="text-xs text-text-muted">Cliente fundador · 32 visitas</p>
      </div>
    </Card>
  );
}

export const rotatingSealVisual: DocVisual = {
  variants: {
    lead: "El anillo gira alrededor de lo que pongas en el centro. Toca uno.",
    items: [
      { id: "default", label: "Marca", note: "El nombre y la flecha del logo por defecto.", code: "<RotatingSeal />", render: () => <RotatingSeal size={112} /> },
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
    lead: "Dos anillos que giran en sentidos contrarios y una pieza que late en el centro.",
    render: () => (
      <div className="relative">
        <RotatingSeal size={160} />
        <Pin n={1} className="-right-2 top-4" />
        <Pin n={2} className="-left-3 bottom-8" />
        <Pin n={3} className="left-1/2 top-1/2 -translate-x-1/2 translate-y-5" />
      </div>
    ),
    marks: ["El texto en el anillo, unos 45 caracteres y terminado en «·».", "La corona de marcas, que gira al revés y más lento.", "La pieza central, que late: la flecha del logo, un número o un icono."],
  },
  inAction: { lead: "La invitación a la beta: el sello gira arriba y lo que dice está escrito justo debajo.", render: () => <RotatingSealInAction /> },
  rules: [
    {
      title: "No es un avatar",
      bad: { note: "El sello en lugar de la foto: gira, distrae y no dice quién es.", render: () => <ClientRow lead={<RotatingSeal size={56} text="Cliente fundador · Bogotá ·" />} /> },
      good: { note: "Avatar con sus iniciales; lo de fundador, en texto.", render: () => <ClientRow lead={<Avatar size="lg"><AvatarFallback>JT</AvatarFallback></Avatar>} /> },
    },
    {
      title: "El mensaje también en texto",
      bad: { note: "Solo el anillo: el lector de pantalla no oye nada.", render: () => <RotatingSeal size={112} text={INVITE} /> },
      good: { note: "Lo mismo, escrito justo debajo.", render: () => <div className="flex flex-col items-center gap-2"><RotatingSeal size={112} text={INVITE} /><Text size="xs" tone="muted">Beta privada · Solo por invitación</Text></div> },
    },
  ],
  checks: [
    { id: "text", title: "El mensaje también en texto", detail: "El sello es aria-hidden: escribe lo mismo justo debajo.", code: "<p>Beta privada · Solo por invitación</p>" },
    { id: "reduced", title: "Quieto con reducir movimiento", detail: "Activa la preferencia: los anillos dejan de girar y el centro deja de latir.", code: "prefers-reduced-motion: reduce" },
    { id: "seam", title: "Sin costura", detail: "Termina el texto en «·» para que la vuelta no se note.", code: 'text="Cohorte 02 · Cupos abiertos ·"' },
    { id: "one", title: "Uno por página", detail: "No es avatar ni botón: no lleva onClick.", code: "<Enter><RotatingSeal /></Enter>" },
  ],
  history: [fromMovement("Corona y latido", "Una corona de marcas gira al revés, la flecha late en el centro y el texto por defecto es el nombre de la marca. La vuelta pasa de 36 a 28 s."), MOLDE_ENTRY, bornWithAtmosphere("RotatingSeal", "El sello de membresía con el texto girando 36 s por vuelta.")],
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
  anatomy: {
    lead: "Una palabra con el gradiente de marca recortado a la letra, dentro de un titular grande.",
    render: () => <FoilAnatomy />,
    marks: [
      "La palabra en `Foil`: el texto transparente deja ver el gradiente y un brillo la cruza cada 7 s.",
      "El resto del titular, en su color de siempre: la lámina solo destaca si lo demás no la lleva.",
      "El texto de apoyo, sin lámina: una palabra por titular.",
    ],
  },
  inAction: { lead: "El hero de la landing: una sola palabra en lámina dentro del titular grande.", render: () => <FoilInAction /> },
  rules: [
    {
      title: "Sobre un titular grande",
      bad: { note: "En un párrafo pequeño la lámina no se ve: parece un error de color.", render: () => <Text size="sm" className="w-[240px]">Agenda tu corte con <Foil>Mateo</Foil> desde el celular.</Text> },
      good: { note: "En un Heading grande, la palabra brilla.", render: () => <Heading level={2} className="w-[260px]">Tu barbería, <Foil as="em">contigo</Foil>.</Heading> },
    },
    {
      title: "Una palabra, no la frase",
      bad: { note: "Todo en lámina: ya nada destaca.", render: () => <Heading level={3} className="w-[260px]"><Foil>La entrenamos contigo, barbería a barbería.</Foil></Heading> },
      good: { note: "Solo la palabra de marca lleva lámina.", render: () => <Heading level={3} className="w-[260px]">La entrenamos <Foil as="em">contigo</Foil>, barbería a barbería.</Heading> },
    },
    {
      title: "Nunca en un botón",
      bad: { note: "La lámina en el botón le quita contraste a la acción.", render: () => <Button><Foil>Reservar cita</Foil></Button> },
      good: { note: "El botón con su color de siempre: se lee y se toca.", render: () => <Button>Reservar cita</Button> },
    },
  ],
  checks: [
    { id: "contrast", title: "La palabra se lee sobre el fondo", detail: "La lámina va en el color de marca: mide su contraste en claro y oscuro.", code: "AA · texto grande" },
    { id: "reduced", title: "Sin barrido con reducir movimiento", detail: "Activa la preferencia: la lámina queda quieta.", code: "prefers-reduced-motion: reduce" },
    { id: "size", title: "Sobre un titular grande", detail: "A 14 px la lámina no se ve.", code: "<Heading level={1}>…<Foil /></Heading>" },
    { id: "few", title: "Una o dos palabras por página", detail: "Portada y cierre; nunca un párrafo o un botón.", code: '<Foil as="em">contigo</Foil>' },
  ],
  history: [MOLDE_ENTRY, bornWithAtmosphere("Foil", "La lámina dorada de la palabra de marca, con el color del tema.")],
};
