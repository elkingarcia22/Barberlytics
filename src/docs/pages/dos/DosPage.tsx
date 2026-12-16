import { NotFoundPage } from "../NotFoundPage";
import { DosHome } from "./DosHome";
import { DosColor } from "./DosColor";
import { DosButton } from "./DosButton";
import { DosBrand } from "./DosBrand";
import { DosHeaders } from "./DosHeaders";
import "./dos.css";

/** La propuesta del diseño nuevo de la doc: cuatro páginas para ver la dirección antes de llevarla al resto. */
export function DosPage({ id }: { id: string }) {
  switch (id) {
    case "inicio":
      return <DosHome />;
    case "color":
      return <DosColor />;
    case "boton":
      return <DosButton />;
    case "marca":
      return <DosBrand />;
    case "cabeceras":
      return <DosHeaders />;
    default:
      return <NotFoundPage />;
  }
}
