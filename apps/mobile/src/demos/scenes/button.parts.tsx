import * as React from "react";
import { View } from "react-native";

import { Card } from "~/vaho/data-display";
import { Menu } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

const noop = () => undefined;

/** «En una fila» y los tamaños del Botón. Los pide `DosButton.tsx` por su nombre. */
export const BUTTON_PARTS = defineScenes({
  button: {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La principal, arriba y a lo ancho", at: "css:[data-testid=guardar]" },
          { mark: "La secundaria, debajo y en contorno", at: "css:[data-testid=cancelar]" },
          { mark: "«⋮» con lo demás, en la cabecera de la pantalla", at: "Más acciones" },
        ],
        render: () => (
          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text weight="semibold">Editar servicio</Text>
                <Text variant="caption">Corte clásico · 45 min</Text>
              </View>
              <Menu accessibilityLabel="Más acciones" title="Corte clásico" items={[{ id: "duplicate", label: "Duplicar" }, { id: "archive", label: "Archivar" }]} onSelect={noop} />
            </View>
            <Button testID="guardar">Guardar</Button>
            <Button testID="cancelar" variant="outline">Cancelar</Button>
          </Card>
        ),
      },
    },
    tamanos: {
      xs: { hug: true, label: "xs", render: () => <Button size="xs">Reservar</Button> },
      sm: { hug: true, label: "sm", render: () => <Button size="sm">Reservar</Button> },
      default: { hug: true, label: "default", render: () => <Button>Reservar</Button> },
      lg: { hug: true, label: "lg", render: () => <Button size="lg">Reservar</Button> },
    },
  },
});
