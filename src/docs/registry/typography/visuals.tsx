import * as React from "react";
import { Heading, Text, type HeadingLevel } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../types";

/** Las fichas de Heading y Text con el molde de Botón, con textos de la barbería. */

const MOLDE = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;

function Pin({ n, className }: { n: number; className?: string }) {
  return <span aria-hidden className={cn("absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-premium", className)}>{n}</span>;
}

/* ── Heading ───────────────────────────────────────────────────────────────────────────── */

const LEVEL_USE: Record<HeadingLevel, string> = {
  1: "Portadas",
  2: "Título de página",
  3: "Sección",
  4: "Card, drawer, diálogo",
  5: "Subsección",
  6: "Bloque o lista",
};

function ClientProfile() {
  const [tab, setTab] = React.useState<"visits" | "notes">("visits");
  return (
    <article className="w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <Text variant="caption">Clientes · Ficha</Text>
      <Heading level={2} className="mt-1">Santiago Pérez</Heading>
      <Text variant="muted">Cliente desde marzo · viene cada 3 semanas con Mateo</Text>
      <div className="mt-4 flex gap-2">
        <Button size="sm" variant={tab === "visits" ? "secondary" : "ghost"} aria-pressed={tab === "visits"} onClick={() => setTab("visits")}>Visitas</Button>
        <Button size="sm" variant={tab === "notes" ? "secondary" : "ghost"} aria-pressed={tab === "notes"} onClick={() => setTab("notes")}>Notas</Button>
      </div>
      <section key={tab} className="dos-rise mt-4 space-y-2">
        <Heading level={4}>{tab === "visits" ? "Últimas visitas" : "Lo que se le escribió"}</Heading>
        {tab === "visits" ? (
          <ul className="space-y-1.5">
            {[["12 dic", "Fade bajo + barba", "$55.000"], ["21 nov", "Fade bajo", "$38.000"]].map(([date, service, total]) => (
              <li key={date} className="flex justify-between gap-3">
                <Text tone="secondary">{date} · {service}</Text>
                <Text tabular weight="medium">{total}</Text>
              </li>
            ))}
          </ul>
        ) : (
          <Text tone="secondary">Le gusta el fade bajo sin raya. Prefiere los sábados temprano.</Text>
        )}
      </section>
    </article>
  );
}

function LevelStack({ levels }: { levels: readonly HeadingLevel[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {levels.map((level, index) => (
        <div key={level} className="flex items-baseline gap-3" style={{ paddingLeft: index * 12 }}>
          <code className="w-6 shrink-0 font-mono text-[11px] text-text-muted">h{level}</code>
          <Heading level={level}>{index === 0 ? "Clientes" : "Frecuentes"}</Heading>
        </div>
      ))}
    </div>
  );
}

function MiniCard({ level }: { level: HeadingLevel }) {
  return (
    <div className="w-56 rounded-2xl border border-border/60 bg-surface p-4">
      <Heading level={level}>Próxima cita</Heading>
      <Text variant="muted">Sábado 9:00 · Mateo</Text>
    </div>
  );
}

function PriceColumn({ tabular }: { tabular: boolean }) {
  return (
    <ul className="w-40 space-y-0.5">
      {["$11.100", "$38.000", "$108.500"].map((price) => (
        <li key={price} className="flex justify-between gap-3">
          <Text tone="secondary">{price === "$11.100" ? "Cejas" : price === "$38.000" ? "Fade" : "Paquete"}</Text>
          <Text tabular={tabular} weight="medium" className="text-right">{price}</Text>
        </li>
      ))}
    </ul>
  );
}

export const headingVisual: DocVisual = {
  variants: {
    lead: "El nivel fija el tamaño; el tono, dónde vive. Toca uno.",
    items: [
      { id: "default", label: "default", note: "Texto principal sobre el fondo de la app.", code: "<Heading level={3}>Agenda de hoy</Heading>", render: () => <Heading level={3}>Agenda de hoy</Heading> },
      { id: "muted", label: "muted", note: "Encabezado de bloque que no compite con el título.", code: '<Heading level={5} tone="muted">Sin confirmar</Heading>', render: () => <Heading level={5} tone="muted">Sin confirmar</Heading> },
      { id: "inverse", label: "inverse", note: "Sobre una superficie oscura de marca.", code: '<Heading level={4} tone="inverse">Cierre de caja</Heading>', render: () => <div className="rounded-xl bg-surface-inverse px-4 py-3"><Heading level={4} tone="inverse">Cierre de caja</Heading></div> },
      { id: "bold", label: "bold", note: "weight=\"bold\" para cifras de portada.", code: '<Heading level={2} weight="bold">$1.240.000</Heading>', render: () => <Heading level={2} weight="bold" className="tabular-nums">$1.240.000</Heading> },
    ],
  },
  anatomy: {
    lead: "Un nivel decide tres cosas a la vez; `as` solo cambia la etiqueta.",
    render: () => (
      <div className="relative px-8 py-6">
        <Heading level={2}>Clientes</Heading>
        <Text variant="muted">Quién viene, con quién y cada cuánto.</Text>
        <Pin n={1} className="left-0 top-7" />
        <Pin n={2} className="right-2 top-4" />
        <Pin n={3} className="left-0 bottom-6" />
      </div>
    ),
    marks: ["La etiqueta: `h2` para level={2}, salvo que `as` diga otra.", "Tamaño e interlínea de la escala (30/38) y la fuente de títulos con tracking ajustado.", "El tono: `text-text-primary` por defecto, que sigue al tema y al modo."],
  },
  sizes: {
    lead: "Seis niveles, de la portada a un bloque. Pasa por encima para medirlos.",
    items: ([1, 2, 3, 4, 5, 6] as const).map((level) => ({ id: `h${level}`, label: `h${level}`, note: LEVEL_USE[level], render: () => <Heading level={level}>Agenda</Heading> })),
  },
  states: {
    items: [
      { id: "full", label: "Entero", render: () => <Heading level={4}>Corte + barba con Mateo</Heading> },
      { id: "truncate", label: "Recortado", note: "truncate: una línea con elipsis; el ancho lo acota el padre.", render: () => <div className="w-40"><Heading level={4} truncate title="Corte + barba + cejas con Mateo">Corte + barba + cejas con Mateo</Heading></div> },
    ],
  },
  inAction: { lead: "La ficha de un cliente: h2 para la persona, h4 para cada bloque que cambia.", hint: "Cambia de pestaña", render: () => <ClientProfile /> },
  rules: [
    {
      title: "Sin saltos de nivel",
      bad: { note: "De h2 a h5: quien navega por encabezados cree que falta una sección.", render: () => <LevelStack levels={[2, 5]} /> },
      good: { note: "Cada bloque baja un nivel: h2 para la pantalla, h3 para la sección.", render: () => <LevelStack levels={[2, 3]} /> },
    },
    {
      title: "El nivel va por el lugar, no por el tamaño",
      bad: { note: "Un h2 dentro de una card grita más que el título de la pantalla.", render: () => <MiniCard level={2} /> },
      good: { note: "Card, drawer o diálogo: h4. La jerarquía se lee sola.", render: () => <MiniCard level={4} /> },
    },
    {
      title: "Recortado, pero con el texto entero",
      bad: { note: "Con truncate y sin title nadie sabe qué servicio era.", render: () => <div className="w-44"><Heading level={5} truncate>Corte + barba + cejas con Mateo</Heading></div> },
      good: { note: "El title (o un Tooltip) dice lo que se cortó.", render: () => <div className="flex w-44 flex-col gap-1"><Heading level={5} truncate title="Corte + barba + cejas con Mateo">Corte + barba + cejas con Mateo</Heading><Text variant="caption">Pasa el cursor: sale entero.</Text></div> },
    },
  ],
  checks: [
    { id: "h1", title: "Un h1 por página", detail: "El título de la pantalla lo pone la cabecera; dentro, desde h2.", code: "<Heading level={2}>Clientes</Heading>" },
    { id: "order", title: "Sin saltos de nivel", detail: "De h2 a h4 sin h3 rompe la navegación por encabezados.", code: "h2 → h3 → h4" },
    { id: "as", title: "as cuando la semántica no cuadra", detail: "Tamaño de h4 dentro de un diálogo que necesita h2.", code: '<Heading level={4} as="h2">…</Heading>' },
    { id: "truncate", title: "Recortado con el texto entero", detail: "Con truncate, el title (o un Tooltip) dice lo que se cortó.", code: 'truncate title="Corte + barba + cejas"' },
    { id: "inverse", title: "inverse solo en oscuro", detail: "Mide el contraste sobre la superficie real.", code: 'tone="inverse"' },
  ],
  history: [MOLDE, { date: "22 sep 2026", title: "Nace Heading", body: "Los seis niveles de título como componente: nadie escribe tamaños a mano." }],
};

/* ── Text ──────────────────────────────────────────────────────────────────────────────── */

function CheckoutSummary() {
  const [tip, setTip] = React.useState(0);
  const lines = [["Fade bajo", 38000], ["Barba perfilada", 25000], ["Aceite de barba", 36000]] as const;
  const subtotal = lines.reduce((sum, [, price]) => sum + price, 0);
  const money = (value: number) => `$${value.toLocaleString("es-CO")}`;
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <Text variant="label">Cuenta de Andrés Gómez</Text>
      <Text variant="caption">Con Mateo · hoy 10:30</Text>
      <ul className="mt-4 space-y-1.5">
        {lines.map(([name, price]) => (
          <li key={name} className="flex justify-between"><Text tone="secondary">{name}</Text><Text tabular>{money(price)}</Text></li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between">
        <Text tone="secondary">Propina</Text>
        <div className="flex gap-1">{[0, 5000, 10000].map((value) => <Button key={value} size="sm" variant={tip === value ? "secondary" : "ghost"} aria-pressed={tip === value} onClick={() => setTip(value)}>{value ? money(value) : "No"}</Button>)}</div>
      </div>
      <div className="mt-3 flex items-baseline justify-between border-t border-border/60 pt-3">
        <Text weight="semibold">Total</Text>
        <Text key={tip} size="xl" weight="bold" tabular className="dos-rise">{money(subtotal + tip)}</Text>
      </div>
      <Text variant="caption" className="mt-2">Ref. <Text variant="code">TX-20261217-08</Text></Text>
    </div>
  );
}

export const textVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Combinaciones listas de tamaño, peso y tono. Toca una.",
    items: [
      { id: "body", label: "body", note: "El texto de interfaz por defecto: 14/20.", code: "<Text>Llega 10 min antes.</Text>", render: () => <Text>Llega 10 minutos antes de tu cita.</Text> },
      { id: "lead", label: "lead", note: "Párrafo de entrada bajo un título.", code: '<Text variant="lead">…</Text>', render: () => <Text variant="lead">Quién viene, con quién y cada cuánto.</Text> },
      { id: "muted", label: "muted", note: "Lo secundario que se puede saltar.", code: '<Text variant="muted">…</Text>', render: () => <Text variant="muted">Última visita hace 3 semanas</Text> },
      { id: "label", label: "label", note: "Rótulo de un dato o de un grupo.", code: '<Text variant="label">Barbero</Text>', render: () => <Text variant="label">Barbero asignado</Text> },
      { id: "caption", label: "caption", note: "Notas al pie y metadatos: 12/16.", code: '<Text variant="caption">…</Text>', render: () => <Text variant="caption">Actualizado hoy a las 9:42</Text> },
      { id: "code", label: "code", note: "Referencias y códigos, en span.", code: '<Text variant="code">TX-08</Text>', render: () => <Text>Referencia <Text variant="code">TX-20261217-08</Text></Text> },
    ],
  },
  anatomy: {
    lead: "Tres ejes y un atajo: lo explícito siempre gana al variant.",
    render: () => (
      <div className="relative flex flex-col gap-2 px-8 py-6">
        <Text variant="caption" tone="negative">No vino a su última cita</Text>
        <Text size="lg" weight="semibold" tabular>$1.240.000</Text>
        <Pin n={1} className="left-0 top-5" />
        <Pin n={2} className="-right-1 top-4" />
        <Pin n={3} className="bottom-6 left-0" />
        <Pin n={4} className="-right-1 bottom-6" />
      </div>
    ),
    marks: ["`variant` fija tamaño, peso y tono de una vez (caption: 12px tenue).", "Un eje explícito lo sobreescribe: tone=\"negative\" sigue siendo caption.", "`size` y `weight` para cifras y KPIs.", "`tabular` para que los números no bailen en columnas."],
  },
  sizes: {
    items: (["xs", "sm", "base", "lg", "xl"] as const).map((size) => ({ id: size, label: size, note: { xs: "12 · notas", sm: "14 · interfaz", base: "16 · lectura", lg: "18 · destacados", xl: "20 · cifras" }[size], render: () => <Text size={size}>Corte + barba</Text> })),
  },
  cases: {
    lead: "Los usos de cada día en la barbería.",
    items: [
      { id: "tones", label: "Tonos de estado", note: "positive, negative y warning con su significado también en palabras.", code: '<Text tone="positive">Pagada</Text>', render: () => <div className="flex flex-col gap-1"><Text tone="positive" weight="medium">Pagada · $55.000</Text><Text tone="warning" weight="medium">Por confirmar</Text><Text tone="negative" weight="medium">No vino</Text></div> },
      { id: "kpi", label: "Cifra con contexto", note: "La cifra grande y tabular; debajo, qué es.", code: '<Text size="xl" weight="bold" tabular>$1.240.000</Text>\n<Text variant="caption">Ventas de hoy</Text>', render: () => <div><Text size="xl" weight="bold" tabular>$1.240.000</Text><Text variant="caption">Ventas de hoy · 14 citas</Text></div> },
      { id: "inline", label: "En línea", note: "as=\"span\" dentro de otro texto o de un Badge.", code: '<Text as="span" weight="semibold">Mateo</Text>', render: () => <Text>Atiende <Text as="span" weight="semibold">Mateo</Text> en la silla <Badge variant="secondary">3</Badge></Text> },
    ],
  },
  states: {
    items: [
      { id: "full", label: "Entero", render: () => <Text>Julián Torres · Corte clásico con tijera y barba</Text> },
      { id: "truncate", label: "Recortado", note: "truncate en una celda estrecha, con title.", render: () => <div className="w-44"><Text truncate title="Julián Torres · Corte clásico con tijera y barba">Julián Torres · Corte clásico con tijera y barba</Text></div> },
    ],
  },
  inAction: { lead: "La cuenta en caja: rótulos, líneas, cifras tabulares y el total que cambia con la propina.", hint: "Elige una propina", render: () => <CheckoutSummary /> },
  rules: [
    {
      title: "El color no es el único aviso",
      bad: { note: "Una cifra en rojo: ¿debe, no vino o se devolvió?", render: () => <Text tone="negative" weight="medium" tabular>$55.000</Text> },
      good: { note: "La palabra dice qué pasó; el color lo refuerza.", render: () => <Text tone="negative" weight="medium">No vino · <Text as="span" tabular>$55.000</Text></Text> },
    },
    {
      title: "Cifras en columna, con tabular",
      bad: { note: "Sin tabular los dígitos bailan y la columna no cuadra.", render: () => <PriceColumn tabular={false} /> },
      good: { note: "Con tabular cada dígito ocupa lo mismo y se suman de un vistazo.", render: () => <PriceColumn tabular /> },
    },
    {
      title: "Lo importante no va tenue",
      bad: { note: "Lo que el barbero tiene que ver, en muted: se lo salta.", render: () => <div className="flex flex-col"><Text weight="medium">Julián Torres</Text><Text variant="muted">Debe $38.000 de la última visita</Text></div> },
      good: { note: "El dato que pide acción, con peso y tono; lo tenue para lo que se puede saltar.", render: () => <div className="flex flex-col"><Text weight="medium">Julián Torres</Text><Text tone="warning" weight="medium">Debe $38.000</Text><Text variant="caption">De la última visita · 12 dic</Text></div> },
    },
  ],
  checks: [
    { id: "tokens", title: "Nada de tamaños a mano", detail: "Ni text-[13px] ni font-bold sueltos: size y weight.", code: '<Text size="sm" weight="medium">' },
    { id: "tabular", title: "Cifras en columna con tabular", detail: "Precios y totales alineados.", code: "<Text tabular>$38.000</Text>" },
    { id: "tone", title: "El color no es el único aviso", detail: "«No vino» se dice en palabras, no solo en rojo.", code: '<Text tone="negative">No vino</Text>' },
    { id: "muted", title: "Lo tenue no es lo importante", detail: "muted y caption para lo que se puede saltar; mide su contraste.", code: 'variant="muted"' },
    { id: "inline", title: "Etiqueta correcta", detail: "Dentro de un párrafo, as=\"span\": un p dentro de otro p no es válido.", code: '<Text as="span">' },
  ],
  history: [MOLDE, { date: "30 dic 2026", title: "Tamaño de 13 px y grises más claros de leer", body: "`size=\"ui\"` es el de las descripciones. `secondary` y `muted` se acercan al color principal en todos los temas." }, { date: "23 dic 2026", title: "Texto con más contraste", body: "positive, negative y warning usan el color de texto de su estado, legible en claro y en oscuro." }, { date: "22 sep 2026", title: "Nace Text", body: "Tamaño, peso y tono como ejes, y presets que los combinan." }],
};
