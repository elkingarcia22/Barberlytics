import { LogoMotion } from "@/components/atmosphere";
import { MotionTiles, type MotionTile } from "./BrandMotionTiles";

/** Los movimientos sencillos del logo: cuatro gestos cortos para el día a día. */
const LOOPS: readonly MotionTile[] = [
  { id: "latido", name: "Latido", use: "Algo está vivo o pide atención.", render: () => <LogoMotion kind="heartbeat" /> },
  { id: "carga", name: "Carga", use: "Mientras la pantalla espera datos.", render: () => <LogoMotion kind="loader" /> },
  { id: "entrada", name: "Entrada", use: "El logo aparece en una cabecera.", render: () => <LogoMotion kind="entrance" /> },
  { id: "brillo", name: "Brillo", use: "Un logro o un momento premium.", render: () => <LogoMotion kind="shine" /> },
];

export function BrandMotionLoops() {
  return <MotionTiles items={LOOPS} className="xl:grid-cols-4" />;
}
