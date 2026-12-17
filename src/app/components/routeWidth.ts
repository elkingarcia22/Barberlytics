/** Las pantallas que ocupan todo el ancho del marco en vez de centrarse a 1140 px (ver `AppLayout`). */
export function isFullWidthRoute(pathname: string): boolean {
  return pathname.startsWith("/calendario");
}
