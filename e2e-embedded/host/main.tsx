import * as React from "react";
import { createRoot } from "react-dom/client";
import { HostContent } from "./HostContent";

/*
 * `?vaho=0` no carga Vaho (así se ve la app hoy) y `?host=0` no carga los estilos de la app (así se ve Vaho solo).
 * Las pruebas comparan cada caso con el de los dos juntos.
 */
const params = new URLSearchParams(location.search);
if (params.get("dark") === "1") document.documentElement.classList.add("dark");
if (params.get("host") !== "0") await import("./host.css");
createRoot(document.getElementById("host")!).render(<HostContent id="legacy" />);

if (params.get("vaho") !== "0") {
  await import("@barberlytics/vaho/styles.css");
  const { Pieces } = await import("./Pieces");
  createRoot(document.getElementById("root")!).render(<Pieces locale={params.get("lang") === "en" ? "en" : "es"} />);
}
document.documentElement.dataset.ready = "";
