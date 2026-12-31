import { Vapor, VAPOR_FRAGMENTS } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { defineEntry, definePlayground } from "../types";
import { Stage } from "./fixtures";
import { BackdropGallery } from "./BackdropGallery";
import { vaporVisual } from "./visuals/backgroundVisuals";

const SHAPES = Object.keys(VAPOR_FRAGMENTS);

export const vaporEntry = defineEntry({
  id: "vapor",
  name: "Vapor",
  group: "atmosphere",
  description:
    "Vapor: humo con los colores de marca del tema, como el de la toalla caliente, pintado por un shader detrás del contenido de un contenedor relative. `shape` dice dónde vive (toda la portada, un lado de la cabecera, un hilo que sube, el techo o un halo en la página) y el cursor lo remueve. Se para fuera de pantalla y queda quieto con «reducir movimiento».",
  importPath: 'import { Vapor } from "@/components/atmosphere"',
  sourcePath: "src/components/atmosphere/vapor/Vapor.tsx",
  status: "beta",
  tags: ["fondo", "humo", "shader", "cabecera"],
  playground: definePlayground({
    controls: {
      shape: { type: "select", label: "Forma", options: SHAPES, default: "side" },
    },
    layout: "stretch",
    render: ({ shape }) => (
      <Stage className="isolate overflow-visible rounded-none border-0 bg-transparent min-h-[300px]">
        <Vapor shape={shape as keyof typeof VAPOR_FRAGMENTS} className="-z-10" />
        <div className="relative flex min-h-[300px] flex-col justify-center gap-2 p-section">
          <Heading level={2}>Botón</Heading>
          <Text variant="muted">Mueve el cursor encima: el vapor se remueve.</Text>
        </div>
      </Stage>
    ),
    code: ({ shape }) => `<section className="relative isolate">
  <Vapor shape="${shape}" className="-z-10" />
  …
</section>`,
  }),
  examples: [
    {
      id: "fondos",
      title: "Fondos de pantalla guardados",
      description: "Todos los fondos de página que se probaron, con su nombre: el vapor discreto y los fondos de módulo. Toca uno para verlo grande y mueve el cursor encima.",
      layout: "stretch",
      code: `<AdminShell config={{ backdrop: "margin" }}>…</AdminShell>`,
      render: () => <BackdropGallery />,
    },
    {
      id: "header",
      title: "Cabecera con bruma lateral",
      description: "El humo sube por la derecha, detrás de la pieza, y se deshace antes del borde. No se ve la caja y el título queda en la zona limpia.",
      layout: "stretch",
      code: `<section className="relative isolate">
  <Vapor shape="side" className="-z-10" />
  …
</section>`,
      render: () => (
        <Stage className="isolate overflow-visible rounded-none border-0 bg-transparent min-h-[240px]">
          <Vapor shape="side" className="-z-10" />
          <div className="relative flex min-h-[240px] flex-col justify-end gap-2 p-section">
            <Heading level={2}>Clientes</Heading>
            <Text variant="muted">Quién viene, con quién y cada cuánto.</Text>
          </div>
        </Stage>
      ),
    },
    {
      id: "page",
      title: "Fondo de una pantalla",
      description: "En la app lo pone el marco: `backdrop` en la configuración del AdminShell (el halo por defecto; el calendario lleva `ceiling`). Vive detrás del menú, la cabecera y el contenido, y con él todas las superficies son de vidrio: solo la de fuera pone color, lo que flota y lo pegajoso desenfocan, y el texto tenue se refuerza para pasar AA (reglas en `src/styles/atmosphere.css`).",
      layout: "stretch",
      code: `<AdminShell config={{ backdrop: "halo" }}>…</AdminShell>`,
      render: () => (
        <Stage className="isolate overflow-visible rounded-none border-0 bg-transparent min-h-[240px]">
          <Vapor shape="halo" className="-z-10" />
          <div className="relative flex min-h-[240px] items-start p-section">
            <Text variant="muted">El halo descansa arriba a la derecha y sigue al cursor.</Text>
          </div>
        </Stage>
      ),
    },
  ],
  props: [
    {
      name: "shape",
      type: '"full" | "side" | "column" | "floor" | "corner" | "veil" | "fog" | "ceiling" | "margin" | "halo"',
      default: '"side"',
      description: "Dónde vive el humo. `full` es la portada; `side`, `column`, `floor`, `corner` y `veil` son cabeceras; `fog`, `ceiling`, `margin` y `halo` son fondos de pantalla.",
    },
    { name: "veil", type: '"strong" | "soft" | "none"', default: '"none"', description: "Un velo del fondo en el centro, para un título encima del humo a pantalla completa." },
    { name: "fade", type: '"edges" | "bottom" | "none"', default: '"edges"', description: "Cómo termina el humo. `edges` lo deshace en jirones antes del borde y lo mezcla con lo que haya detrás; `bottom` es la caída suave de un hero a todo el ancho; `none` llena el contenedor, solo para el fondo de una pantalla entera." },
    { name: "maxDpr", type: "number", default: "1.25", description: "Tope de densidad de píxeles del lienzo. Un fondo detrás de toda la app va a `0.5`: casi todo está tapado y cuesta una fracción." },
    { name: "fps", type: "number", default: "30", description: "Cuadros por segundo. El humo se mueve despacio: el fondo de la app va a 24." },
    { name: "className", type: "string", description: "Normalmente `-z-10`, dentro de un contenedor `relative isolate`." },
  ],
  choose: {
    when: ["Una portada pide el ambiente de la toalla caliente, con humo de la marca."],
    instead: [
      { need: "Basta con una luz quieta", use: "halo" },
      { need: "Basta con textura", use: "grain" },
    ],
  },
  guidelines: {
    do: [
      "Una sola vez por pantalla: en la cabecera o como fondo, no las dos.",
      "En pantallas de trabajo usa las formas discretas (`halo`, `ceiling`, `margin`); `full` es solo para la portada.",
      "La app usa `hair` en todas las pantallas (lo fija `AppLayout`): un rayo de luz que sigue al cursor y, al moverlo, suelta cabello corto como en el acceso. El vapor (`halo`, `ceiling`) y los fondos de módulo (`silk`, `aurora`, `showcase`, `brushed`, `threads`, `neon`, `edge`, `moire`, `grid`) quedan guardados aquí para volver a usarlos; si se usan, que sean premium y sutiles, nunca puntos ni piezas grandes.",
      "Con vapor detrás, deja que las piezas usen sus fondos de siempre (`bg-card`, `bg-surface`, `bg-popover`, `bg-muted`): el vidrio se aplica solo. No pintes fondos sólidos a mano encima.",
      "Deja el título en la zona limpia: `side` ya deja libre la izquierda.",
      "Pon el humo sobre la página, en un contenedor sin borde ni fondo. Se dispersa hacia las esquinas y se mezcla con lo que haya detrás.",
    ],
    dont: [
      "No le pongas marco ni lo recortes con `overflow-hidden`: el humo se leería como un recuadro.",
      "No lo metas dentro de tarjetas ni detrás de tablas: compite con los datos.",
      "No añadas `backdrop-filter` a una tarjeta: se vuelve la raíz del desenfoque y lo pegajoso de dentro se ve más oscuro.",
      "No pongas texto largo encima del humo sin velo: el contraste cambia mientras se mueve.",
      "No lo pintes a resolución completa ni a 60 cuadros detrás de una pantalla de trabajo: a pantalla completa ocupaba la app el ~75 % del tiempo. Baja `maxDpr` y `fps`.",
    ],
  },
  related: ["halo", "grain", "barber-pole"],
  visual: vaporVisual,
});
