import * as React from "react";
import { View } from "react-native";

import { MOBILE_TABS, type MobileTab, type MobileTabId } from "@/features/access/mobileTabs";
import type { IconName } from "@/icons/iconTypes";
import { tr } from "~/i18n";
import { ListItem, ListSection } from "~/vaho/lists";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";

import { PhoneFrame } from "./PhoneFrame";
import { say } from "./samples";

/**
 * La barra de pestañas para la doc. En la app la pinta el teléfono (`NativeTabs`), y en el navegador esa barra sale
 * arriba y encima del título: aquí se dibuja como se ve en la mano, con las mismas pestañas de cada rol.
 */
export const OWNER_TABS = ["inicio", "agenda", "clipper", "clientes", "mas"] as const satisfies readonly MobileTabId[];
export const DESK_TABS = ["agenda", "clientes", "clipper", "caja", "mas"] as const satisfies readonly MobileTabId[];
export const BARBER_TABS = ["agenda", "cartera", "clipper", "pago", "mas"] as const satisfies readonly MobileTabId[];

interface TabBarSampleProps {
  tabs: readonly MobileTabId[];
  active: MobileTabId;
  onChange: (id: MobileTabId) => void;
  /** La pestaña con algo sin leer. */
  unread?: MobileTabId;
}

function Tab({ tab, isActive, isUnread, onPress }: { tab: MobileTab; isActive: boolean; isUnread: boolean; onPress: () => void }) {
  const label = tr(tab.label);
  return (
    <VahoPressable accessibilityRole="tab" accessibilityState={{ selected: isActive }} aria-selected={isActive} accessibilityLabel={isUnread ? `${label}, respuesta sin leer` : label} onPress={onPress} className="min-h-14 flex-1 items-center justify-center gap-1" pressedClassName="active:opacity-60">
      <View>
        <ThemaIcon name={tab.icon as IconName} size="md" tone={isActive ? "primary" : "muted"} />
        {isUnread ? <View testID="sin-leer" className="absolute -right-1 -top-0.5 size-2.5 rounded-full border border-surface bg-destructive" /> : null}
      </View>
      <Text size="xs" weight="medium" tone={isActive ? "primary" : "muted"} maxScale={MAX_SCALE.chrome} numberOfLines={1}>
        {label}
      </Text>
    </VahoPressable>
  );
}

export function TabBarSample({ tabs, active, onChange, unread }: TabBarSampleProps) {
  return (
    <View accessibilityRole="tablist" className="flex-row border-t border-border/60 bg-surface px-1 pb-4 pt-1.5">
      {tabs.map((id) => (
        <Tab key={id} tab={MOBILE_TABS[id]} isActive={id === active} isUnread={id === unread} onPress={() => onChange(id)} />
      ))}
    </View>
  );
}

const CONTENT: Record<MobileTabId, readonly { title: string; description: string }[]> = {
  inicio: [{ title: "$ 640.000 hoy", description: "14 citas, 11 cobradas" }, { title: "2 huecos esta tarde", description: "Camilo, a las 3:00 y a las 4:30" }],
  agenda: [{ title: "10:30 · Andrés Gómez", description: "Fade con Mateo" }, { title: "11:15 · Julián Torres", description: "Corte y barba con Daniela" }],
  clientes: [{ title: "Andrés Gómez", description: "Viene cada 3 semanas" }, { title: "Santiago Pérez", description: "Hace 45 días que no viene" }],
  caja: [{ title: "Julián Torres", description: "$ 45.000, por cobrar" }, { title: "Felipe Castro", description: "$ 30.000, en efectivo" }],
  cartera: [{ title: "42 clientes tuyos", description: "6 se pasaron de su fecha" }, { title: "Santiago Pérez", description: "Hace 45 días que no viene" }],
  pago: [{ title: "$ 820.000 esta semana", description: "23 servicios, 2 propinas" }, { title: "Se paga el sábado", description: "Comisión del 50 %" }],
  clipper: [{ title: "¿Quién no vino esta semana?", description: "Pregunta sugerida" }, { title: "¿Qué huecos quedan mañana?", description: "Pregunta sugerida" }],
  mas: [{ title: "Equipo", description: "4 barberos" }, { title: "Configuración", description: "Horario, pagos y reserva online" }],
};

/** El teléfono entero: la pantalla de arriba cambia con la pestaña. */
export function TabBarPhone({ tabs = OWNER_TABS, start = tabs[0], unread }: { tabs?: readonly MobileTabId[]; start?: MobileTabId; unread?: MobileTabId }) {
  const [active, setActive] = React.useState<MobileTabId>(start);
  const [pending, setPending] = React.useState(unread);
  const choose = (id: MobileTabId) => {
    setActive(id);
    if (id === pending) setPending(undefined);
  };
  return (
    <PhoneFrame dimmed={false}>
      <View className="grow gap-4 px-4 pt-12">
        <Text size="xl" weight="bold" accessibilityRole="header">
          {tr(MOBILE_TABS[active].label)}
        </Text>
        <ListSection>
          {CONTENT[active].map((row, index, all) => (
            <ListItem key={row.title} title={row.title} description={row.description} accessory="chevron" separator={index < all.length - 1} onPress={say(`Abre «${row.title}»`)} />
          ))}
        </ListSection>
      </View>
      <TabBarSample tabs={tabs} active={active} onChange={choose} unread={pending} />
    </PhoneFrame>
  );
}

/** Solo la barra, para compararla con la de la web. */
export function LiveTabBar({ tabs = OWNER_TABS, start = tabs[0], unread }: { tabs?: readonly MobileTabId[]; start?: MobileTabId; unread?: MobileTabId }) {
  const [active, setActive] = React.useState<MobileTabId>(start);
  const [pending, setPending] = React.useState(unread);
  return (
    <View className="overflow-hidden rounded-2xl border border-border/60">
      <TabBarSample
        tabs={tabs}
        active={active}
        unread={pending}
        onChange={(id) => {
          setActive(id);
          if (id === pending) setPending(undefined);
        }}
      />
    </View>
  );
}
