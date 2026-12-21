import * as React from "react";
import { View } from "react-native";

import { useActionSheet, confirm } from "~/vaho/overlays";
import { Button, Spinner } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Avatar, Badge, Card, Separator, type BadgeVariant } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";

/** Las demos de la app de piezas, por id de ficha. La doc las incrusta en la pestaña Móvil. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Text variant="eyebrow">{title}</Text>
      <View className="flex-row flex-wrap items-center gap-3">{children}</View>
    </View>
  );
}

function ButtonDemo() {
  const [busy, setBusy] = React.useState(false);
  return (
    <View className="gap-section">
      <Group title="Variantes">
        <Button>Cobrar</Button>
        <Button variant="outline">Reagendar</Button>
        <Button variant="secondary">Nota</Button>
        <Button variant="ghost">Omitir</Button>
        <Button variant="destructive">Cancelar cita</Button>
        <Button variant="link">Ver historial</Button>
      </Group>
      <Group title="Tamaños">
        <Button size="xs">xs</Button>
        <Button size="sm">sm</Button>
        <Button>default</Button>
        <Button size="lg">lg</Button>
        <Button size="icon" variant="outline" aria-label="Más opciones">
          <ThemaIcon name="more" />
        </Button>
      </Group>
      <Group title="Cargando y a lo ancho">
        <Button
          fullWidth
          size="lg"
          loading={busy}
          loadingLabel="Cobrando…"
          onPress={() => {
            setBusy(true);
            setTimeout(() => setBusy(false), 1500);
          }}
        >
          Cobrar US$ 44
        </Button>
      </Group>
    </View>
  );
}

function TextDemo() {
  return (
    <View className="gap-3">
      <Text variant="eyebrow">Falta cobrar</Text>
      <Text size="xl" weight="bold" tabular>
        US$ 1.537,64
      </Text>
      <Text>Corte y barba con Daniela, a las 10:30.</Text>
      <Text variant="lead">El cuerpo es de 17, como en iOS; crece con la letra del sistema.</Text>
      <Text variant="caption">Agendada hace 6 días</Text>
      <Text tone="positive">Cobrada</Text>
      <Text tone="negative">No vino</Text>
    </View>
  );
}

function HeadingDemo() {
  return (
    <View className="gap-3">
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} level={level}>{`Nivel ${level} · Agenda de hoy`}</Heading>
      ))}
    </View>
  );
}

function ActionSheetDemo() {
  const { show } = useActionSheet();
  return (
    <Button
      variant="outline"
      onPress={() =>
        show({
          title: "Cita de Andrés Gómez",
          options: [
            { label: "Reagendar", onPress: () => undefined },
            { label: "Enviar recordatorio", onPress: () => undefined },
            { label: "Cancelar la cita", destructive: true, onPress: () => undefined },
          ],
        })
      }
    >
      Abrir acciones
    </Button>
  );
}

function ConfirmDemo() {
  const [answer, setAnswer] = React.useState<string>("");
  return (
    <View className="gap-3">
      <Button
        variant="destructive"
        onPress={async () => setAnswer((await confirm({ title: "¿Cancelar la cita?", message: "Andrés recibe un SMS con el aviso.", confirmLabel: "Cancelar la cita", cancelLabel: "Mantener", destructive: true })) ? "Cancelada" : "Se mantiene")}
      >
        Cancelar la cita
      </Button>
      {answer ? <Text variant="caption">{answer}</Text> : null}
    </View>
  );
}

function BadgeDemo() {
  const variants: BadgeVariant[] = ["default", "secondary", "outline", "neutral", "positive", "caution", "warning", "negative", "info", "destructive"];
  return (
    <View className="flex-row flex-wrap gap-2">
      {variants.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </View>
  );
}

function CardDemo() {
  return (
    <View className="gap-stack">
      <Card>
        <Text variant="eyebrow">Falta cobrar</Text>
        <Text size="xl" weight="bold" tabular>
          US$ 310
        </Text>
        <Separator />
        <Text variant="muted">7 cuentas abiertas de hoy</Text>
      </Card>
      <Card onPress={() => toast("Abriste la tarjeta")} accessibilityLabel="Andrés Gómez, 10:30">
        <View className="flex-row items-center gap-3">
          <Avatar name="Andrés Gómez" />
          <View className="flex-1 gap-0.5">
            <Text weight="semibold">Andrés Gómez</Text>
            <Text variant="caption">Corte y barba · 10:30</Text>
          </View>
          <Badge variant="positive">Confirmada</Badge>
        </View>
      </Card>
    </View>
  );
}

function AvatarDemo() {
  return (
    <View className="flex-row items-end gap-3">
      <Avatar size="sm" name="Daniela Osorio" />
      <Avatar name="Lorena Lemos" />
      <Avatar size="lg" name="Hernán Moreno" />
      <Avatar size="xl" name="Juan" />
    </View>
  );
}

function ToastDemo() {
  return (
    <View className="gap-3">
      <Button variant="outline" onPress={() => toast.success("Cita guardada", { description: "Andrés, mañana a las 10:30" })}>
        Éxito
      </Button>
      <Button variant="outline" onPress={() => toast.error("No se pudo cobrar", { description: "Revisa la conexión y vuelve a intentar" })}>
        Error
      </Button>
      <Button variant="outline" onPress={() => toast("Cita cancelada", { action: { label: "Deshacer", onClick: () => toast.success("Cita recuperada") } })}>
        Con deshacer
      </Button>
    </View>
  );
}

export const DEMOS: Readonly<Record<string, { title: string; Demo: () => React.ReactElement }>> = {
  button: { title: "Button", Demo: ButtonDemo },
  text: { title: "Text", Demo: TextDemo },
  heading: { title: "Heading", Demo: HeadingDemo },
  spinner: { title: "Spinner", Demo: () => <Spinner size="large" /> },
  "action-sheet": { title: "Hoja de acciones", Demo: ActionSheetDemo },
  "confirm-dialog": { title: "Confirmar", Demo: ConfirmDemo },
  badge: { title: "Badge", Demo: BadgeDemo },
  card: { title: "Card", Demo: CardDemo },
  avatar: { title: "Avatar", Demo: AvatarDemo },
  "thema-toaster": { title: "Avisos", Demo: ToastDemo },
};
