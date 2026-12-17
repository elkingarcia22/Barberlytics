import * as React from "react";
import { GlassIcon, ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "../components/CodeBlock";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { IconExplorer, SizeRuler, ToneBoard } from "./icons/IconGallery";
import { GlassLab, MenuScene, ScreenReaderDemo } from "./icons/IconScenes";
import { ICON_NAMES } from "./icons/iconData";

/** La librería entera pesa: se carga al abrir su sección. */
const IconLibrary = React.lazy(() => import("./icons/IconLibrary").then((module) => ({ default: module.IconLibrary })));

/* ── Código ────────────────────────────────────────────────────────────────────────────── */

const USAGE = `import { ThemaIcon } from "@/icons";

<ThemaIcon name="appointment" />                    // 24px, color heredado
<ThemaIcon name="warning" size="sm" tone="warning" />
<ThemaIcon name="success" label="Pagada" decorative={false} />

// Fuera del registro, Hugeicons directo (stroke rounded, 1.5):
import { HugeiconsIcon } from "@hugeicons/react";
import { RocketIcon } from "@hugeicons/core-free-icons";
<Button><HugeiconsIcon icon={RocketIcon} strokeWidth={1.5} /> Lanzar</Button>
// …y si el icono se repite, añádelo al registro y a IconName.

// Piezas que reciben el icono como componente (el menú lateral, el rail):
import { iconComponent } from "@/icons";
{ id: "equipo", labelKey: "nav.team", icon: iconComponent("mustache"), path: "/usuarios" }`;

const REGISTRY_NOTE = `// src/icons/iconRegistry.ts — el único archivo que importa el proveedor.
import { DashboardSquare01Icon, TaskDaily01Icon } from "@hugeicons/core-free-icons";

export const iconRegistry: Record<IconName, IconData> = {
  dashboard: DashboardSquare01Icon,
  survey: TaskDaily01Icon,
  // Cambiar de set solo toca los imports de aquí; IconName no cambia.
};

// Lo que Hugeicons no trae (el bigote) se dibuja en src/icons/customIcons.ts con su misma
// gramática —24×24, trazo 1.5 redondo, currentColor— y entra al registro como uno más.
// Es la única excepción a «nada de SVG pegados», y cada icono lo aprueba el usuario.`;

const GLASS_USAGE = `import { GlassIcon } from "@/icons";

// Atajo del inicio: ilustración + título + descripción
<a href="/calendario" className="flex items-center gap-4">
  <GlassIcon name="appointment" tone="violet" />
  <span>
    <strong>Agenda</strong>
    <p>18 citas hoy.</p>
  </span>
</a>

// Estado vacío: tamaño grande, tono de marca
<GlassIcon name="users" tone="brand" size={96} />

// Indicador con significado propio (sin texto al lado): dale label
<GlassIcon name="success" tone="green" size={48} label="Pagada" />`;

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const RULES: readonly DosCase[] = [
  {
    title: "Un botón de solo icono lleva nombre",
    bad: {
      node: (
        <Button size="icon" variant="outline" tabIndex={-1}>
          <ThemaIcon name="smsCode" />
        </Button>
      ),
      note: "Sin aria-label ni tooltip: nadie sabe si envía un SMS o abre el chat.",
    },
    good: {
      node: (
        <span className="flex flex-col items-center gap-2">
          <span className="rounded-lg bg-nav px-2.5 py-1 text-xs text-nav-foreground">Enviar recordatorio por SMS</span>
          <Button size="icon" variant="outline" tabIndex={-1} aria-label="Enviar recordatorio por SMS">
            <ThemaIcon name="smsCode" />
          </Button>
        </span>
      ),
      note: "aria-label y tooltip con las mismas palabras.",
    },
  },
  {
    title: "Un concepto, un icono",
    bad: {
      node: (
        <span className="flex gap-3 text-text-primary">
          <ThemaIcon name="calendar" />
          <ThemaIcon name="clock" />
          <ThemaIcon name="appointment" />
        </span>
      ),
      note: "Tres pantallas, tres dibujos para «cita»: parecen cosas distintas.",
    },
    good: {
      node: (
        <span className="flex gap-3 text-primary">
          <ThemaIcon name="appointment" tone="primary" />
          <ThemaIcon name="appointment" tone="primary" />
          <ThemaIcon name="appointment" tone="primary" />
        </span>
      ),
      note: "El registro decide el glifo de appointment; la pantalla solo lo pide.",
    },
  },
  {
    title: "Glass ilustra, no es un botón",
    bad: {
      node: (
        <Button variant="outline" tabIndex={-1} className="h-auto gap-2 py-1.5">
          <GlassIcon name="cashRegister" tone="green" size={48} /> Cobrar
        </Button>
      ),
      note: "La ilustración dentro de un botón pesa más que la acción.",
    },
    good: {
      node: (
        <span className="flex items-center gap-4">
          <GlassIcon name="cashRegister" tone="green" size={48} />
          <span>
            <span className="block text-sm font-semibold text-text-primary">Caja</span>
            <span className="block text-xs text-text-secondary">$540.000 cobrados hoy</span>
          </span>
        </span>
      ),
      note: "Junto a un título, en un atajo o un estado vacío. En los botones va ThemaIcon.",
    },
  },
  {
    title: "Del registro, no de otra librería",
    bad: { node: <code className="rounded-xl border border-border/60 bg-card px-3 py-2 font-mono text-sm text-text-primary">{`import { Scissors } from "@/icons/glyphs/Scissors";`}</code>, note: "Otro trazo y otro grosor; además no cambia si cambia el registro." },
    good: { node: <code className="rounded-xl border border-border/60 bg-card px-3 py-2 font-mono text-sm text-text-primary">{`<ThemaIcon name="scissors" />`}</code>, note: "Los glifos de @/icons/glyphs (los nombres que venían de lucide) son para código heredado; lo nuevo pide el concepto." },
  },
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

export function IconsPage() {
  const [selected, setSelected] = React.useState<IconName>("scissors");

  const groups: DosGroup[] = [
    {
      id: "registro",
      label: "Registro",
      sections: [
        { id: "galeria", title: "Galería", lead: "Todo el registro de interfaz (Hugeicons, trazo 1.5). Busca en inglés o en español y toca uno para verlo de cerca.", content: <IconExplorer selected={selected} onSelect={setSelected} /> },
        { id: "tamanos", title: "Tamaños", lead: `Cinco tallas, cada una con su lugar. Elige una: «${selected}» se pone en su contexto.`, content: <SizeRuler name={selected} /> },
        { id: "tonos", title: "Tonos", lead: "Los tonos apuntan a los tokens semánticos: siguen al tema y al modo.", content: <ToneBoard name={selected} /> },
      ],
    },
    {
      id: "libreria",
      label: "Librería",
      sections: [
        {
          id: "libreria-hugeicons",
          title: "Toda la librería",
          lead: "El set completo de Hugeicons, para cuando el registro no tiene el icono que buscas. El punto verde marca los que ya tienen nombre en Thema; los demás traen las líneas para sumarlos al registro.",
          content: (
            <React.Suspense fallback={null}>
              <IconLibrary />
            </React.Suspense>
          ),
        },
      ],
    },
    {
      id: "glass",
      label: "Glass",
      sections: [
        { id: "ilustraciones", title: "Ilustraciones", lead: "Para atajos, indicadores y estados vacíos, siempre con texto al lado. Cambia el tamaño y el tono.", content: <GlassLab /> },
        { id: "glass-codigo", title: "Cómo se usa", content: <CodeBlock code={GLASS_USAGE} /> },
      ],
    },
    {
      id: "en-accion",
      label: "En acción",
      sections: [{ id: "menu", title: "El menú de la barbería", lead: "Cada módulo con un objeto de la barbería: silla, caja, champú, bigote.", content: <MenuScene /> }],
    },
    {
      id: "reglas",
      label: "Qué hacer y qué no",
      sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }],
    },
    {
      id: "codigo",
      label: "Código",
      sections: [
        { id: "uso", title: "Uso", lead: "ThemaIcon para la interfaz; iconComponent para las piezas que reciben el icono como componente.", content: <CodeBlock code={USAGE} /> },
        { id: "registro-archivo", title: "El registro", lead: "Un solo archivo conoce al proveedor. Cambiar de set no toca ninguna pantalla.", content: <CodeBlock code={REGISTRY_NOTE} /> },
      ],
    },
    {
      id: "accesibilidad",
      label: "Accesibilidad",
      sections: [{ id: "lector", title: "Lo que oye un lector", lead: "Por defecto un icono es decorativo. Elige un caso y escucha qué se lee.", content: <ScreenReaderDemo /> }],
    },
  ];

  return (
    <DosDocLayout
      title="Iconos"
      lead="Un registro semántico: las pantallas piden «appointment» o «warning», no un dibujo concreto."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="scissors" size="xs" />}>{ICON_NAMES.length} iconos</DosChip>
          <DosChip>Hugeicons · 1.5</DosChip>
          <DosChip>Glass 48 · 64 · 96</DosChip>
        </>
      }
      actions={
        <CopyAction
          text='Iconos en Thema: solo <ThemaIcon name="…" /> de @/icons con nombres de src/icons/iconRegistry.ts (tallas xs 14, sm 16, md 24, lg 32, xl 40; tonos default, muted, primary, positive, negative, warning, info, inverse). En botones el icono hereda la talla. Botón de solo icono: aria-label y tooltip. Icono con significado sin texto: decorative={false} y label. GlassIcon solo para atajos y estados vacíos, con texto al lado. lucide-react ya no existe en el proyecto; los glifos de @/icons/glyphs solo donde el registro no llega. Nada de SVG pegados.'
          label="Copiar para IA"
        />
      }
      groups={groups}
    />
  );
}
