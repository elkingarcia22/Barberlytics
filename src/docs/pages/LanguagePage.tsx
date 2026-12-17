import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { LOCALES, useLocale } from "@/i18n";
import { CodeBlock } from "../components/CodeBlock";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { FallbackLab, FormatsLab, LabelMeter, LayersLab, TryLanguage } from "./language/LanguageLabs";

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
          <ThemaIcon name="error" className="size-4" /> No pudimos guardar la cita de Carlos Rojas. Intenta de nuevo.
        </p>
      ),
      note: "Qué pasó, con qué, y qué hacer ahora. En español de todos los días.",
    },
  },
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "como-funciona",
    label: "Cómo funciona",
    sections: [
      {
        id: "capas",
        title: "Dos capas, a propósito",
        lead: "Confundirlas deja una aplicación a medio traducir: el sistema no traduce tu contenido, te presta el idioma. Pasa por cada capa para verla.",
        content: <LayersLab />,
      },
      {
        id: "probar",
        title: "Pruébalo",
        lead: "El mismo selector de la cabecera: cambia el idioma y mira la navegación, las migas y esta doc.",
        content: <TryLanguage />,
      },
      {
        id: "faltantes",
        title: "Si falta una traducción",
        lead: "El idioma pedido cae al inglés y el inglés al español. Apaga traducciones y mira qué se ve.",
        content: <FallbackLab />,
      },
    ],
  },
  {
    id: "formatos",
    label: "Formatos",
    sections: [
      {
        id: "intl",
        title: "Números y fechas no se traducen: se formatean",
        lead: "Intl ya viene en el navegador y sabe de cada idioma más que cualquier diccionario. El sistema solo le pasa el idioma activo.",
        content: <FormatsLab />,
      },
    ],
  },
  {
    id: "redaccion",
    label: "Redacción",
    sections: [
      {
        id: "etiquetas",
        title: "Etiquetas de 24 caracteres",
        lead: "El texto de un botón, y el del disparador de un filtro, es una etiqueta: «Fecha de contacto», no «Contactados: cualquier fecha». Escribe y mide.",
        content: <LabelMeter />,
      },
      { id: "haz-y-evita", title: "Haz y evita", content: <DosCompare cases={RULES} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      {
        id: "uso",
        title: "Cómo se usa",
        lead: "Un proveedor arriba del árbol y un hook donde haga falta, igual que el tema.",
        content: (
          <div className="grid gap-4 lg:grid-cols-2">
            <CodeBlock code={PROVIDER_CODE} />
            <CodeBlock code={HOOK_CODE} />
          </div>
        ),
      },
      {
        id: "carga",
        title: "Cada idioma se descarga cuando hace falta",
        lead: "El diccionario de la app pesa cientos de KB por idioma: con loadMessages solo viaja el que se usa. El arranque trae el del idioma guardado antes del primer render, así no se ve un instante en español.",
        content: <CodeBlock code={LOADER_CODE} />,
      },
      {
        id: "localized",
        title: "Textos que viven junto a lo que describen",
        lead: "Localized acepta la cadena de siempre o un objeto por idioma; useLocalizer lo resuelve.",
        content: <CodeBlock code={LOCALIZED_CODE} />,
      },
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
          text="Idioma en Thema: las cadenas del sistema con useT() (t('common.cancel'), t('table.selected', { count })); el contenido de la app lo traduce la app con el idioma de useLocale(). Números y fechas con formatNumber/formatDate/formatRelativeTime. Si falta una traducción cae a inglés y luego a español. Botones de 24 caracteres como máximo, español claro sin jerga."
          label="Copiar para IA"
        />
      }
      groups={GROUPS}
    />
  );
}
