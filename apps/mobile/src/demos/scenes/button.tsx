import * as React from "react";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";

import { say } from "../samples";
import { defineScenes } from "./types";

function LeadingIcon() {
  const { theme } = useVahoTheme();
  return (
    <Button onPress={say("Abre la cita nueva")}>
      <ThemaIcon name="plus" size="sm" color={theme.colors.primaryForeground} />
      <Text>Nueva cita</Text>
    </Button>
  );
}

/** La ficha del Botón está hecha a mano (`DosButton.tsx`): pide estas escenas una por una. */
export const BUTTON_SCENES = defineScenes({
  button: {
    tipos: {
      default: { hug: true, label: "Primario", render: () => <Button onPress={say("Guardado")}>Guardar</Button> },
      outline: { hug: true, label: "Contorno", render: () => <Button variant="outline" onPress={say("Exportando la lista…")}>Exportar</Button> },
      secondary: { hug: true, label: "Secundario", render: () => <Button variant="secondary" onPress={say("Abre el resto de la lista")}>Ver más</Button> },
      ghost: { hug: true, label: "Fantasma", render: () => <Button variant="ghost" onPress={say("Abre los filtros")}>Filtrar</Button> },
      destructive: { hug: true, label: "Peligro", render: () => <Button variant="destructive" onPress={say("Eliminado")}>Eliminar</Button> },
      link: { hug: true, label: "Enlace", render: () => <Button variant="link" onPress={say("Abre la lista completa")}>Ver todo</Button> },
    },
    casos: {
      leading: { hug: true, label: "Icono delante", render: () => <LeadingIcon /> },
      trailing: { hug: true, label: "Icono detrás", render: () => <Button variant="outline" onPress={say("Abre la agenda")}><Text>Ver agenda</Text><ThemaIcon name="arrowRight" size="sm" /></Button> },
      only: { hug: true, label: "Solo icono", render: () => <Button variant="outline" size="icon" aria-label="Descargar recibo" onPress={say("Descargando el recibo…")}><ThemaIcon name="download" /></Button> },
      "empty-icon": { hug: true, render: () => <Button variant="outline" onPress={say("Abre el servicio nuevo")}><ThemaIcon name="plus" size="sm" /><Text>Crear servicio</Text></Button> },
      "empty-text": { hug: true, render: () => <Button variant="outline" onPress={say("Abre las plantillas")}>Ver plantillas</Button> },
      "empty-loading": { hug: true, render: () => <Button variant="outline" loading loadingLabel="Generando…">Sugerir con IA</Button> },
      "empty-disabled": { hug: true, render: () => <Button variant="outline" disabled><ThemaIcon name="upload" size="sm" /><Text>Importar catálogo</Text></Button> },
    },
    estados: {
      rest: { hug: true, label: "Reposo", render: () => <Button size="lg" onPress={say("Cita guardada")}>Guardar cita</Button> },
      pressed: { hug: true, label: "Presionado", render: () => <Button size="lg" className="bg-primary/80" onPress={say("Cita guardada")}>Guardar cita</Button> },
      loading: { hug: true, label: "Cargando", render: () => <Button size="lg" loading loadingLabel="Guardando…">Guardar cita</Button> },
      disabled: { hug: true, label: "Deshabilitado", render: () => <Button size="lg" disabled>Guardar cita</Button> },
    },
  },
});
