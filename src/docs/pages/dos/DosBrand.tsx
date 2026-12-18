import { ThemaIcon } from "@/icons";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { CodeCard } from "../../components/CodeCard";
import { Guidelines, PlaygroundCard } from "../../components/EntryVisuals";
import { PropsTable } from "../../components/PropsTable";
import { barberlyticsLogoEntry } from "../../registry/ui/barberlytics-logo";
import { DosCompare, type DosCase } from "./DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { BrandActions } from "./brand/BrandActions";
import { BrandCode } from "./brand/BrandCode";
import { BrandPiecesGrid, BrandSizes } from "./brand/BrandCraft";
import { BrandMotionLoops } from "./brand/BrandMotionLoops";
import { BrandMotionGrowth } from "./brand/BrandMotionScene";
import { BrandLayers, BrandVersions } from "./brand/BrandLayers";
import { BRAND_RULES } from "./brand/brandRules";
import { BrandDownloads } from "./brand/BrandDownloads";
import { BrandFavicon } from "./brand/BrandFavicon";
import { BrandAnatomy } from "./brand/BrandMeaning";
import { BrandThemes } from "./brand/BrandThemes";
import { BrandLogoVsText, BrandTypeface } from "./brand/BrandTypeface";
import { TenantBrand } from "./brand/TenantBrand";

/* ── La portada de la marca: el logo se dibuja y luego cae el corte ─────────────────────── */

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const MISUSES = [
  { title: "No se deforma", note: "Estirado deja de ser la marca.", style: { transform: "scaleX(1.5)" } },
  { title: "No se gira", note: "Inclinado parece un error de imprenta.", style: { transform: "rotate(-12deg)" } },
  { title: "No se le cambia el color", note: "Otro color no sigue al tema ni a la marca.", style: { filter: "hue-rotate(140deg) saturate(2)" } },
  { title: "Sin sombras ni efectos", note: "Los efectos lo ensucian y no se leen en oscuro.", style: { filter: "drop-shadow(4px 6px 0 hsl(var(--foreground) / 0.6))" } },
];

/** Cada mal uso es un caso: primero el logo maltratado y luego entra tal cual, con su aire. */
const BRAND_CASES: readonly DosCase[] = MISUSES.map((item) => ({
  title: item.title,
  bad: {
    node: (
      <span style={item.style} className="inline-block text-text-primary">
        <BarberlyticsLogo height={32} />
      </span>
    ),
    note: item.note,
  },
  good: {
    node: (
      <span className="flex items-center gap-8 text-text-primary">
        <BarberlyticsLogo height={32} />
        <span className="rounded-2xl bg-nav p-3 text-nav-foreground">
          <BarberlyticsLogo height={24} />
        </span>
      </span>
    ),
    note: "Tal cual, sobre la superficie o sobre el cromo, con su aire.",
  },
}));

const GROUPS: DosGroup[] = [
  {
    id: "logo",
    label: "Logo",
    sections: [
      { id: "capas", title: "Se arma por capas", lead: "El aire, el oficio, la lectura y el pulso. Pasa por una capa para levantarla.", content: <BrandLayers /> },
      { id: "versiones", title: "Versiones", lead: "Tres tintas sobre los dos suelos del producto. Toca una para abrirla.", content: <BrandVersions /> },
      { id: "medidas", title: "Medidas", lead: "Todo se mide en «x», la altura de la «B». El logo mide 8,9 x por 2 x; la flecha sola, 2,5 x por 1,7 x.", content: <BrandAnatomy /> },
      { id: "tamanos", title: "Tamaños", lead: "Arrastra la altura y mira hasta dónde se puede achicar.", content: <BrandSizes /> },
    ],
  },
  {
    id: "color-y-letra",
    label: "Color y letra",
    sections: [
      { id: "temas", title: "En los diez temas", lead: "Toca un color: el logo se pinta con ese tema, en claro y en oscuro.", content: <BrandThemes /> },
      { id: "tipografia", title: "Tipografía del logo", lead: "La letra con la que está dibujado el logo. Escribe para probarla.", content: <BrandTypeface /> },
      { id: "logo-y-texto", title: "Logo o texto", lead: "Cuándo va el dibujo y cuándo el nombre escrito.", content: <BrandLogoVsText /> },
    ],
  },
  {
    id: "en-la-app",
    label: "En la app",
    sections: [
      { id: "favicon", title: "Favicon e icono de app", lead: "La flecha sobre su propio cuadro. Mírala en la pestaña y a cada tamaño.", content: <BrandFavicon /> },
      {
        id: "marca-de-cada-barberia",
        title: "La marca de cada barbería",
        lead: "Cada barbería trabaja con su isologo y su nombre. Elige un caso y míralo en el menú.",
        content: <TenantBrand />,
      },
    ],
  },
  {
    id: "movimiento",
    label: "Movimiento",
    sections: [
      { id: "crece", title: "Crece", lead: "La animación grande del logo: el negocio sube y se vuelve la marca. Dale a Reproducir o llévala a mano.", content: <BrandMotionGrowth /> },
      { id: "sencillas", title: "Más sencillas", lead: "Cuatro gestos cortos para el día a día. Toca uno para repetirlo.", content: <BrandMotionLoops /> },
      { id: "piezas", title: "Las piezas del oficio", lead: "Quince piezas de la barbería, cada una con su gesto.", content: <BrandPiecesGrid /> },
      { id: "en-accion", title: "En transiciones y acciones", lead: "Las mismas piezas puestas a trabajar. Toca una para repetirla.", content: <BrandActions /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={BRAND_CASES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={BRAND_RULES.do} donts={BRAND_RULES.dont} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      ...(barberlyticsLogoEntry.playground ? [{ id: "pruebalo", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <PlaygroundCard playground={barberlyticsLogoEntry.playground} /> }] : []),
      { id: "importar", title: "Importar", content: <CodeCard code={barberlyticsLogoEntry.importPath} file={barberlyticsLogoEntry.sourcePath} /> },
      { id: "usos", title: "Dónde va", lead: "Elige un uso: se pinta y debajo va su código.", content: <BrandCode /> },
      ...(barberlyticsLogoEntry.props?.length ? [{ id: "props", title: "Props", content: <PropsTable props={barberlyticsLogoEntry.props} /> }] : []),
    ],
  },
  {
    id: "descargas",
    label: "Descargas",
    sections: [
      {
        id: "archivos",
        title: "Archivos",
        lead: "Arma la versión que necesitas y bájala en PNG o SVG. O llévate todo el kit.",
        content: <BrandDownloads />,
      },
    ],
  },
];

export function DosBrand() {
  return (
    <DosDocLayout
      title="Barberlytics"
      lead="La marca de la empresa y del producto, la que ven barberos y clientes. La del sistema de diseño es Vaho."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="scissors" className="size-3.5" />}>Barberlytics</DosChip>
          <DosChip>Logotipo · isotipo</DosChip>
          <DosChip>Sigue al tema</DosChip>
        </>
      }
      actions={<CopyAction text='import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo"' label="Copiar import" />}
      groups={GROUPS}
    />
  );
}
