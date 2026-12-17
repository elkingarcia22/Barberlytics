import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { VahoExploration } from "./VahoExploration";
import {
  VahoBackgrounds,
  VahoConstruction,
  VahoGradient,
  VahoHero,
  VahoMarkHero,
  VahoMisuse,
  VahoName,
  VahoPersonality,
  VahoSizing,
  VahoTwoBrands,
  VahoTypePair,
  VahoVersions,
  VahoWordType,
} from "./VahoIdentity";
import { VahoApplications, VahoAtmosphere, VahoCode, VahoDownloads, VahoLockups, VahoMotion, VahoSurfaces, VahoVolume } from "./VahoSystem";

const AI_BRIEF =
  "Marca del sistema de diseño: se llama Vaho (siempre «vaho» en minúsculas en el logo). La empresa y el producto son Barberlytics: en src/features y src/app solo va BarberlyticsLogo; Vaho solo en la doc, el repo y herramientas internas, y nunca las dos marcas juntas en una pieza. Logo: <VahoLogo variant=\"mark\"|\"wordmark\" tone=\"brand\"|\"mono\"|\"inverse\" height animated tagline title /> de src/docs/components/VahoLogo; una V monolínea (trazo 6,5 en lienzo 64) con volutas que se apaga hacia arriba, con el degradado de marca del tema (--color-brand-gradient-to abajo, via, from arriba). Sobre el primario, tone=\"inverse\". Mínimo 16 px el isotipo y 24 px el logotipo; aire de media altura. Palabra en font-heading semibold, minúsculas, tracking-tight. Movimiento: solo la entrada de una vez (clip-path de abajo arriba, 900 ms ease-out-expo), nunca en bucle. Atmósfera con <Vapor shape> de @/components/atmosphere, uno por página.";

/**
 * Vaho, la marca del sistema de diseño. Se lee como un manual de marca: concepto, logo,
 * tipografía, color, movimiento, atmósfera, volumen, composiciones, aplicaciones,
 * implementación y, al final, cómo se llegó a ella.
 */
export function VahoBrand() {
  const groups: DosGroup[] = [
    {
      id: "concepto",
      label: "Concepto",
      sections: [
        { id: "vaho", title: "Vaho", lead: "El sistema de diseño tiene nombre y marca propios.", content: <VahoHero /> },
        { id: "nombre", title: "El nombre", lead: "Por qué se llama así.", content: <VahoName /> },
        { id: "personalidad", title: "Personalidad", lead: "Cómo es y cómo no es. Sirve para decidir cualquier pieza nueva.", content: <VahoPersonality /> },
        { id: "dos-marcas", title: "Dos marcas", lead: "Barberlytics es la empresa; Vaho, cómo se construye. Cada una tiene su sitio.", content: <VahoTwoBrands /> },
      ],
    },
    {
      id: "logo",
      label: "Logo",
      sections: [
        { id: "isotipo", title: "El isotipo", lead: "La V con voluta: una sola línea que nace firme y se evapora.", content: <VahoMarkHero /> },
        { id: "construccion", title: "Construcción", lead: "Retícula de 8, un trazo y tres puntos de control.", content: <VahoConstruction /> },
        { id: "versiones", title: "Versiones", lead: "Isotipo, logotipo, una tinta y sobre el primario.", content: <VahoVersions /> },
        { id: "tamano-y-aire", title: "Tamaño y aire", lead: "Hasta dónde se achica y cuánto sitio pide.", content: <VahoSizing /> },
        { id: "usos-incorrectos", title: "Usos incorrectos", lead: "Arrastra la línea para comparar.", content: <VahoMisuse /> },
      ],
    },
    {
      id: "tipografia",
      label: "Tipografía",
      sections: [
        { id: "la-palabra", title: "La palabra", lead: "«vaho», escrita siempre igual.", content: <VahoWordType /> },
        { id: "pareja", title: "Pareja tipográfica", lead: "Títulos y texto: las dos fuentes del tema activo.", content: <VahoTypePair /> },
      ],
    },
    {
      id: "color",
      label: "Color",
      sections: [
        { id: "degradado", title: "El degradado", lead: "Tres tintas del tema, de lo hondo a lo que se apaga.", content: <VahoGradient /> },
        { id: "sobre-fondos", title: "Sobre fondos", lead: "Los cuatro suelos donde se pone la marca.", content: <VahoBackgrounds /> },
      ],
    },
    {
      id: "movimiento",
      label: "Movimiento",
      sections: [{ id: "entrada", title: "La entrada", lead: "La V sube una vez, del vértice a las volutas, y se queda quieta.", content: <VahoMotion /> }],
    },
    {
      id: "atmosfera",
      label: "Atmósfera",
      sections: [
        { id: "fondos-de-vapor", title: "Fondos de vapor", lead: "El vaho de verdad, detrás de la marca. Elige una forma.", content: <VahoAtmosphere /> },
        { id: "superficies", title: "Vidrio, grano y halo", lead: "Lo que va encima del vaho.", content: <VahoSurfaces /> },
      ],
    },
    {
      id: "volumen",
      label: "Volumen",
      sections: [{ id: "en-3d", title: "En 3D", lead: "La V con profundidad y la pila que representa.", content: <VahoVolume /> }],
    },
    {
      id: "composiciones",
      label: "Composiciones",
      sections: [
        { id: "armados", title: "Armados", lead: "Cómo se combinan la V, la palabra y la línea.", content: <VahoLockups /> },
        { id: "aplicaciones", title: "Aplicaciones", lead: "Dónde vive: pestaña, panel, icono y portadas.", content: <VahoApplications /> },
      ],
    },
    {
      id: "implementacion",
      label: "Implementación",
      sections: [
        { id: "en-codigo", title: "En código", lead: "Un componente, seis props.", content: <VahoCode /> },
        { id: "descargas", title: "Descargas", lead: "El isotipo en SVG.", content: <VahoDownloads /> },
      ],
    },
    {
      id: "historia",
      label: "Historia",
      sections: [{ id: "exploracion", title: "Exploración", lead: "Las siete rondas hasta la V con voluta.", content: <VahoExploration /> }],
    },
  ];

  return (
    <DosDocLayout
      title="Vaho"
      lead="La marca del sistema de diseño de Barberlytics."
      chips={
        <>
          <DosChip>Marca del sistema</DosChip>
          <DosChip>v0.1</DosChip>
        </>
      }
      actions={<CopyAction text={AI_BRIEF} label="Copiar para IA" />}
      groups={groups}
    />
  );
}
