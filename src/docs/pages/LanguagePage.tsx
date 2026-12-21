import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { LOCALES, useLocale } from "@/i18n";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { FormatStrips } from "./language/FormatStrips";
import { LanguageLayers } from "./language/LanguageLayers";
import { FallbackLab, TryLanguage } from "./language/LanguageLabs";
import { LabelStage } from "./language/LabelStage";
import { MessageAnatomy } from "./language/MessageAnatomy";
import { MessageTable } from "./language/MessageTable";
import { VoiceLink } from "./language/VoiceLink";

/* ── Código ────────────────────────────────────────────────────────────────────────────── */

const PROVIDER_CODE = `import { LocaleProvider } from "@/i18n";

<LocaleProvider>
  <ThemeProvider>{children}</ThemeProvider>
</LocaleProvider>`;

const HOOK_CODE = `import { useT, useLocale } from "@/i18n";

const t = useT();
<Button>{t("common.cancel")}</Button>
<p>{t("table.selected", { count: 3 })}</p>   // "3 seleccionados"

// El idioma activo, para tu propia librería de traducciones
const { locale, formatNumber, formatDate } = useLocale();`;

const LOADER_CODE = `import { APP_MESSAGES, APP_MESSAGE_LOADER } from "@/app/i18n";

// Solo el español viaja con la app (es la fuente y el último recambio).
// El inglés (~500 KB) se trae cuando alguien lo usa.
<LocaleProvider messages={APP_MESSAGES} loadMessages={APP_MESSAGE_LOADER}>
  {children}
</LocaleProvider>`;

const LOCALIZED_CODE = `import type { Localized } from "@/i18n";

// Un texto largo que vive junto a lo que describe acepta las dos formas:
description: "La acción del sistema."                       // solo español
description: { es: "La acción del sistema.", en: "The system's action." }

// Y se resuelve con el idioma activo:
const tr = useLocalizer();
<p>{tr(entry.description)}</p>`;

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const Code = ({ children }: { children: string }) => (
  <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">{children}</code>
);

const RULES: DosCase[] = [
  {
    title: "Las cadenas del sistema, con t()",
    bad: {
      node: (
        <div className="flex gap-2">
          <Button variant="outline">Cancelar</Button>
          <Button>Confirm</Button>
        </div>
      ),
      note: "«Cancelar» escrito a mano no cambia con el idioma: el diálogo queda mitad y mitad.",
    },
    good: {
      node: (
        <div className="flex gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>Confirm</Button>
        </div>
      ),
      note: 't("common.cancel") y t("common.confirm"): un solo interruptor para los dos.',
    },
  },
  {
    title: "El plural lo pone el catálogo",
    bad: { node: <Code>{'{count} + " seleccionados"'}</Code>, note: "Con una fila marcada dice «1 seleccionados»." },
    good: { node: <Code>{'t("table.selected", { count })'}</Code>, note: "El catálogo trae singular y plural: «1 seleccionado», «3 seleccionados»." },
  },
  {
    title: "Números y fechas se formatean",
    bad: {
      node: <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">$45,000.00</span>,
      note: "Formato a mano: en es-CO el punto separa los miles y la coma, los decimales.",
    },
    good: {
      node: <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">$ 45.000</span>,
      note: "formatNumber con el idioma activo: Intl sabe la convención de cada país.",
    },
  },
  {
    title: "Etiquetas cortas",
    // voz-ignora: ejemplo de lo que no va
    bad: { node: <Button>Enviar recordatorio por SMS al cliente</Button>, note: "38 caracteres: no cabe en la barra ni en el celular." },
    good: { node: <Button>Enviar recordatorio</Button>, note: "24 caracteres como máximo; el canal (SMS o correo) lo dice la pantalla." },
  },
  {
    title: "Claro, sin jerga",
    bad: {
      node: (
        <p className="flex items-center gap-2 text-sm text-destructive">
          <ThemaIcon name="error" className="size-4" /> Error 500: request failed (POST /appointments)
        </p>
      ),
      note: "Habla la máquina: quien atiende la caja no sabe qué pasó ni qué hacer.",
    },
    good: {
      node: (
        <p className="flex items-center gap-2 text-sm text-destructive">
          <ThemaIcon name="error" className="size-4" /> No pudimos guardar la cita de Carlos Rojas. Inténtalo de nuevo.
        </p>
      ),
      note: "Qué pasó, con qué, y qué hacer ahora. En español de todos los días.",
    },
  },
];

const DOES = [
  "Pide las cadenas del sistema con `t()`: un solo interruptor cambia toda la interfaz.",
  "Traduce el contenido de tu app con el idioma de `useLocale()`.",
  "Formatea números, dinero y fechas con `formatNumber` y `formatDate`.",
  "Escribe etiquetas de 24 caracteres como máximo, en español de todos los días.",
];
const DONTS = [
  "No escribas «Cancelar» a mano en un botón del sistema.",
  "No armes plurales sumando textos: el catálogo trae singular y plural.",
  "No pongas puntos y comas de miles a mano: cada país tiene su convención.",
  "No enseñes errores de máquina (códigos, rutas, inglés técnico) a quien atiende la caja.",
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "como-funciona",
    label: "Cómo funciona",
    sections: [
      { id: "capas", title: "Dos capas", lead: "Una pantalla de cobro separada en lo que traduce el sistema y lo que traduce la app. Cambia el idioma y mira cuál cambia sola.", content: <LanguageLayers /> },
      { id: "probar", title: "Pruébalo", lead: "El mismo selector de la cabecera: cambia el idioma de toda la doc.", content: <TryLanguage /> },
      { id: "faltantes", title: "Si falta una traducción", lead: "El idioma pedido cae al inglés y el inglés al español. Apaga traducciones y mira qué se ve.", content: <FallbackLab /> },
    ],
  },
  {
    id: "formatos",
    label: "Formatos",
    sections: [{ id: "intl", title: "Se formatean, no se traducen", lead: "Cinco formatos. Abre uno y míralo en los dos idiomas.", content: <FormatStrips /> }],
  },
  {
    id: "redaccion",
    label: "Redacción",
    sections: [
      { id: "etiquetas", title: "Etiquetas de 24 caracteres", lead: "Un botón dice su acción en 24 caracteres. Escribe y mira cómo queda en el celular.", content: <LabelStage /> },
      { id: "mensajes", title: "Un mensaje en tres partes", lead: "Qué pasó, con qué y qué hacer. Apaga «Como lo dice Vaho» para ver cómo lo diría la máquina.", content: <MessageAnatomy /> },
      { id: "voz", title: "Cómo suena", lead: "La personalidad, el tono de cada momento y las palabras que van tienen su propia página.", content: <VoiceLink /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "proveedor", title: "El proveedor", lead: "Una vez, arriba del árbol, igual que el tema.", content: <CodeCard code={PROVIDER_CODE} file="src/app/providers.tsx" /> },
      { id: "uso", title: "En una pantalla", lead: "Un hook donde haga falta.", content: <CodeCard code={HOOK_CODE} /> },
      { id: "carga", title: "Cada idioma se descarga cuando hace falta", lead: "Solo el español viaja con la app; el resto llega antes del primer render.", content: <CodeCard code={LOADER_CODE} file="src/app/i18n/index.ts" /> },
      { id: "localized", title: "Textos junto a lo que describen", lead: "Localized acepta la cadena o un objeto por idioma.", content: <CodeCard code={LOCALIZED_CODE} file="src/i18n/localized.ts" /> },
      { id: "catalogo", title: "El catálogo", lead: "Algunas claves del sistema con su texto en cada idioma.", content: <MessageTable /> },
    ],
  },
];

/**
 * El fundamento de idioma. Cuenta primero la decisión de fondo —qué traduce el sistema y qué
 * traduce cada aplicación— porque es lo que decide si una plataforma acaba traducida entera.
 */
export function LanguagePage() {
  const { current } = useLocale();
  return (
    <DosDocLayout
      title="Idioma"
      lead="Un solo interruptor para toda la interfaz: el sistema trae sus cadenas y te presta el idioma."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="globe" className="size-3.5" />}>Activo: {current.nativeName}</DosChip>
          <DosChip>{LOCALES.length} idiomas</DosChip>
          <DosChip>Fuente: español</DosChip>
        </>
      }
      actions={
        <CopyAction
          text="Idioma en Vaho: las cadenas del sistema con useT() (t('common.cancel'), t('table.selected', { count })); el contenido de la app lo traduce la app con el idioma de useLocale(). Números y fechas con formatNumber/formatDate/formatRelativeTime. Si falta una traducción cae a inglés y luego a español. Botones de 24 caracteres como máximo, español claro sin jerga."
          label="Copiar para IA"
        />
      }
      groups={GROUPS}
    />
  );
}
