import { PRODUCT_PHOTOS, SERVICE_PHOTOS, TEAM_PHOTOS } from "@/mocks/media";

/**
 * Las fotos de las muestras: las mismas que usa la ficha en la web, para que los dos lados de «Diferencias» enseñen lo
 * mismo. Nada de dibujos ni de huecos con icono, salvo en la muestra que enseña justo eso.
 */
const work = (id: string): string => `https://images.unsplash.com/${id}?w=600&h=750&fit=crop&auto=format&q=70`;

export const CUT_PHOTO = SERVICE_PHOTOS.svc_corte;
export const FADE_PHOTO = SERVICE_PHOTOS.svc_fade;
export const BEARD_PHOTO = SERVICE_PHOTOS.svc_barba;
export const COMBO_PHOTO = SERVICE_PHOTOS.svc_combo;
export const KID_PHOTO = SERVICE_PHOTOS.svc_nino;
export const SHAVE_PHOTO = SERVICE_PHOTOS.svc_afeitado;
export const PREMIUM_PHOTO = SERVICE_PHOTOS.svc_premium;
export const CLASSIC_PHOTO = work("photo-1672642150228-3fcd5826ec26");
export const TEXTURE_PHOTO = work("photo-1593702275687-f8b402bf1fb5");
export const SCISSORS_PHOTO = work("photo-1567894340315-735d7c361db0");

export const POMADE_PHOTO = PRODUCT_PHOTOS.prd_pomada;
export const OIL_PHOTO = PRODUCT_PHOTOS.prd_aceite;
export const WAX_PHOTO = PRODUCT_PHOTOS.prd_cera;

export const MATEO_PHOTO = TEAM_PHOTOS["team-04"];
export const DANIELA_PHOTO = TEAM_PHOTOS["team-01"];
export const SANTIAGO_PHOTO = TEAM_PHOTOS["team-07"];

/** La sede, para las portadas. */
export const SHOP_PHOTO = "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=60";

/** Los trabajos de la galería de un barbero. La barba perfilada es `CLASSIC_PHOTO`. */
export const SHARP_FADE_PHOTO = work("photo-1647140655214-e4a2d914971f");
export const TAPER_PHOTO = work("photo-1648221122323-572c13a31663");
export const CROP_PHOTO = work("photo-1705976062088-5433328c2dcd");
export const SIDE_PART_PHOTO = work("photo-1521490214993-bfb6f7dc096d");
export const CUT_AND_BEARD_PHOTO = work("photo-1532710093739-9470acff878f");

export const DANIELA_ROW_PHOTO = TEAM_PHOTOS["team-02"];
