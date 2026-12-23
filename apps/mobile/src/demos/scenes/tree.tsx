import { Tree } from "~/vaho/data-display";

import { EQUIPO, PayrollTree, SEDES, SEDES_SMALL } from "../tree";
import { defineScenes } from "./types";

export const TREE_SCENES = defineScenes({
  tree: {
    tipos: {
      none: { note: "Toca una sede: se abre en su sitio y enseña a su gente.", render: () => <Tree nodes={SEDES_SMALL} defaultExpandedIds={["norte"]} accessibilityLabel="Sedes" /> },
      single: { note: "Tocar una rama la abre; se elige una persona.", render: () => <Tree nodes={SEDES_SMALL} selectable="single" defaultExpandedIds={["norte"]} defaultSelectedIds={["nicolas"]} accessibilityLabel="Sedes" /> },
      multiple: { note: "La casilla de la sede marca a todos; el resto de la fila la abre.", render: () => <Tree nodes={SEDES_SMALL} selectable="multiple" defaultExpandedIds={["norte"]} defaultSelectedIds={["felipe"]} accessibilityLabel="Sedes" /> },
    },
    estados: {
      collapsed: { render: () => <Tree nodes={SEDES} accessibilityLabel="Sedes" /> },
      expanded: { render: () => <Tree nodes={SEDES} defaultExpandedIds={["norte"]} accessibilityLabel="Sedes" /> },
      partial: { render: () => <Tree nodes={SEDES} selectable="multiple" defaultExpandedIds={["centro"]} defaultSelectedIds={["mateo"]} accessibilityLabel="Sedes" /> },
      empty: { render: () => <Tree nodes={[]} emptyLabel="Aún no hay sucursales" /> },
    },
    anatomia: {
      pieza: {
        lead: "Acordeones anidados: cada rama se abre en su sitio y sus hijos entran con sangría.",
        parts: [
          { mark: "La rama: tocar la fila la abre o la cierra. La flecha solo lo dice.", at: "Sede Norte ^1" },
          { mark: "La casilla de la rama marca todo lo de dentro; a medias, lleva una raya.", at: "css:[role=checkbox][aria-checked=mixed]" },
          { mark: "La hoja: la fila entera la elige.", at: "Felipe ^1" },
          { mark: "El contador: cuántos cuelgan de la rama.", at: "3" },
          { mark: "Lo que no se puede elegir dice por qué.", at: "Sergio (de vacaciones) ^1" },
        ],
        render: () => <Tree nodes={SEDES} selectable="multiple" defaultExpandedIds={["norte"]} defaultSelectedIds={["felipe"]} accessibilityLabel="Sedes" />,
      },
    },
    tamanos: {
      sm: { skip: "En la app hay una sola altura: 48, para acertar con el dedo." },
      default: { lead: "En la app no se elige: hay una sola altura.", note: "Filas de 48 o más.", render: () => <Tree nodes={SEDES.slice(0, 1)} accessibilityLabel="Sedes" /> },
    },
    casos: {
      "audience-selection": { label: "Elegir a varias personas", note: "Marcar una sede marca a su equipo. La cifra cuenta personas, no sedes.", render: () => <PayrollTree /> },
      "single-select": { label: "Elegir quién atiende", note: "Una persona a la vez. Las sedes solo se abren.", render: () => <Tree nodes={SEDES} selectable="single" defaultExpandedIds={["centro"]} defaultSelectedIds={["mateo"]} accessibilityLabel="Sedes y equipo" /> },
      "icons-and-disabled": { label: "Tres niveles y uno apagado", note: "Lo apagado no se elige ni cuenta para su rama.", render: () => <Tree nodes={EQUIPO} selectable="multiple" defaultExpandedIds={["el-corte", "atencion"]} accessibilityLabel="Equipo" /> },
      empty: { label: "Sin nadie todavía", note: "Con `nodes` vacío sale `emptyLabel`.", render: () => <Tree nodes={[]} emptyLabel="Aún no hay sucursales" /> },
    },
  },
});
