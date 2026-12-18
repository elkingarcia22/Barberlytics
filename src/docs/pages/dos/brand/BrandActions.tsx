import { BarberScene } from "@/components/atmosphere";
import { MotionTiles, type MotionTile } from "./BrandMotionTiles";

/** Las piezas del oficio puestas a trabajar: seis escenas para transiciones y acciones. */
const ACTIONS: readonly MotionTile[] = [
  { id: "barrido", name: "Barrido de poste", use: "Cambiar de pantalla.", render: () => <BarberScene kind="pole-wipe" /> },
  { id: "tijera", name: "Corte de tijera", use: "Pasar al siguiente paso.", render: () => <BarberScene kind="scissor-cut" /> },
  { id: "navaja", name: "Pasada de navaja", use: "Borrar o limpiar una fila.", render: () => <BarberScene kind="razor-swipe" /> },
  { id: "maquina", name: "Pasada de máquina", use: "Cargar o mostrar avance.", render: () => <BarberScene kind="clipper-pass" /> },
  { id: "sello", name: "Sellado", use: "Guardar o confirmar.", render: () => <BarberScene kind="seal-stamp" /> },
  { id: "peinado", name: "Peinado", use: "Ordenar o filtrar una lista.", render: () => <BarberScene kind="comb-sort" /> },
];

export function BrandActions() {
  return <MotionTiles items={ACTIONS} className="lg:grid-cols-3" />;
}
