import { BARBER_TABS, DESK_TABS, LiveTabBar, OWNER_TABS, TabBarPhone } from "../TabBarPhone";

import { defineScenes } from "./types";

const WITHOUT_CLIENTS = OWNER_TABS.filter((id) => id !== "clientes");

/** La barra de abajo: en la app la pinta el teléfono; aquí, dibujada con las mismas pestañas. */
export const TAB_BAR_SCENES = defineScenes({
  "thema-mobile-tab-bar": {
    tipos: {
      five: { note: "Las del dueño. Cinco es el tope: lo demás va en «Más».", render: () => <LiveTabBar /> },
      four: { note: "Sin permiso para Clientes, su pestaña no sale y las demás ganan ancho.", render: () => <LiveTabBar tabs={WITHOUT_CLIENTS} start="agenda" /> },
      dot: { note: "El punto avisa de que Clipper contestó. Se va al abrirlo.", render: () => <LiveTabBar unread="clipper" /> },
    },
    casos: {
      basic: { full: true, label: "En la app del dueño", note: "Toca las pestañas: cambia la pantalla de arriba.", render: () => <TabBarPhone /> },
      three: { full: true, label: "En la app del barbero", note: "Cada rol tiene las suyas: aquí, su agenda, su cartera y su pago.", render: () => <TabBarPhone tabs={BARBER_TABS} /> },
    },
    estados: {
      active: { note: "La activa lleva el color primario en el icono y en el nombre.", render: () => <LiveTabBar tabs={DESK_TABS} start="caja" /> },
      badge: { label: "Con aviso", note: "Un punto y no un número: solo dice que hay algo nuevo.", render: () => <LiveTabBar start="agenda" unread="clipper" /> },
      disabled: { skip: "Una pestaña que el rol no puede abrir no sale: no se apaga." },
    },
    anatomia: {
      pieza: {
        lead: "La barra es la del teléfono, con los colores de Vaho. Aquí se ve dibujada.",
        parts: [
          { mark: "La barra: abajo, a todo el ancho y por encima de la franja de gestos.", at: "css:[role=tablist]" },
          { mark: "La pestaña activa, en el color primario.", at: "css:[role=tab][aria-selected=true]" },
          { mark: "Clipper va en el centro, con su orbe y un punto si contestó.", at: "css:[data-testid=clipper-orb]" },
          { mark: "«Más», siempre al final: lo que no tiene pestaña propia.", at: "Más" },
        ],
        render: () => <LiveTabBar unread="clipper" />,
      },
    },
  },
});
