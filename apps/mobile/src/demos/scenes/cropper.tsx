import { CropperSample, ProfileCrop } from "../CropperSample";
import { MATEO_PHOTO, SHOP_PHOTO } from "../photos";

import { defineScenes } from "./types";

const WIDE = 16 / 9;

/** El recorte de fotos, a la vista y con el dedo: las mismas fotos que recorta la web. */
export const CROPPER_SCENES = defineScenes({
  "image-cropper": {
    tipos: {
      square: { note: "`aspect={1}`: el isologo de la barbería. Arrastra para mover y pellizca para acercar.", render: () => <CropperSample uri={SHOP_PHOTO} /> },
      round: { note: "`cropShape=\"round\"`: la foto de perfil. Solo cambia la guía.", render: () => <CropperSample uri={MATEO_PHOTO} cropShape="round" /> },
      wide: { note: "`aspect={16 / 9}`: la portada de la reserva online.", render: () => <CropperSample uri={SHOP_PHOTO} aspect={WIDE} /> },
      simple: { skip: "En la app siempre va así: mover, acercar y girar de 90 en 90. No hay extras que quitar." },
    },
    casos: {
      dialog: { label: "Tu foto de perfil", note: "Encuadra, toca «Usar esta foto» y mira cómo queda en la agenda.", render: () => <ProfileCrop uri={MATEO_PHOTO} name="Mateo" /> },
    },
    estados: {
      rect: { render: () => <CropperSample uri={SHOP_PHOTO} /> },
      round: { note: "El resultado sigue siendo un cuadrado.", render: () => <CropperSample uri={MATEO_PHOTO} cropShape="round" /> },
      wide: { render: () => <CropperSample uri={SHOP_PHOTO} aspect={WIDE} /> },
    },
    anatomia: {
      pieza: {
        lead: "La foto bajo una guía fija. Debajo, los mismos ajustes en botones, para quien no puede pellizcar.",
        parts: [
          { mark: "La foto: se arrastra y se pellizca. Nunca deja un hueco dentro de la guía.", at: "css:[aria-label='Encuadre de la foto']" },
          { mark: "Alejar y acercar, con el porcentaje en medio.", at: ["Alejar", "Acercar"] },
          { mark: "Girar de 90 en 90 grados.", at: "Girar 90 grados" },
          { mark: "Restablecer: vuelve al encuadre inicial.", at: "Restablecer" },
        ],
        render: () => <CropperSample uri={MATEO_PHOTO} cropShape="round" />,
      },
    },
  },
});
