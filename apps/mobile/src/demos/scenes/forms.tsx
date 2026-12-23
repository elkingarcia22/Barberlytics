import * as React from "react";
import { View } from "react-native";

import { Avatar, Badge, Card } from "~/vaho/data-display";
import { EmptyState, toast } from "~/vaho/feedback";
import { FilterChips, FilterSheet } from "~/vaho/filters";
import { Field, FormSection, Input, InputOtp, NumberField, PhoneInput, SettingsBlock, SettingsRow, SettingsSwitch, Textarea } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { SearchField } from "~/vaho/search";
import { ColorPicker, MultiSelect, openSelection, Rating, Select, SelectionScreen, Switch, type SelectOption } from "~/vaho/selection";
import { Heading, Text } from "~/vaho/typography";

import { Live } from "../Live";
import { defineScenes } from "./types";

const BARBERS: SelectOption[] = [
  { value: "mateo", label: "Mateo" },
  { value: "daniela", label: "Daniela" },
  { value: "camilo", label: "Camilo" },
];

const BARBERS_WITH_COUNT: SelectOption[] = [
  { value: "mateo", label: "Mateo", detail: "Sede Centro · 6 citas" },
  { value: "daniela", label: "Daniela", detail: "Sede Norte · 4 citas" },
  { value: "camilo", label: "Camilo", detail: "Sede Centro · 5 citas" },
];

const STAGES: SelectOption[] = [
  { value: "ok", label: "Al día" },
  { value: "late", label: "Va tarde" },
  { value: "lost", label: "Se perdió" },
];

const BARBERS_WITH_SLOT: SelectOption[] = [
  { value: "daniela", label: "Daniela Osorio", detail: "Libre a las 3:30 p. m." },
  { value: "julian", label: "Julián Mejía", detail: "Libre a las 4:00 p. m." },
  { value: "santiago", label: "Santiago Ríos", detail: "Sin huecos hoy", disabled: true },
];

const CLIENTS: SelectOption[] = [
  { value: "santiago", label: "Santiago Pérez", detail: "300 123 4567", leading: <Avatar name="Santiago Pérez" size="sm" /> },
  { value: "mateo", label: "Mateo Rojas", detail: "311 222 3344", leading: <Avatar name="Mateo Rojas" size="sm" /> },
  { value: "andres", label: "Andrés Gómez", detail: "320 555 1020", leading: <Avatar name="Andrés Gómez" size="sm" /> },
  { value: "julian", label: "Julián Torres", detail: "315 900 8080", leading: <Avatar name="Julián Torres" size="sm" /> },
  { value: "felipe", label: "Felipe Cárdenas", detail: "315 555 0178", leading: <Avatar name="Felipe Cárdenas" size="sm" /> },
  { value: "nicolas", label: "Nicolás Duarte", detail: "320 555 0110", leading: <Avatar name="Nicolás Duarte" size="sm" /> },
  { value: "tomas", label: "Tomás Quintero", detail: "301 555 0163", leading: <Avatar name="Tomás Quintero" size="sm" /> },
  { value: "esteban", label: "Esteban Rojas", detail: "302 555 0127", leading: <Avatar name="Esteban Rojas" size="sm" /> },
  { value: "sebastian", label: "Sebastián Lara", detail: "304 555 0194", leading: <Avatar name="Sebastián Lara" size="sm" /> },
  { value: "juan", label: "Juan Pablo Henao", detail: "311 555 0136", leading: <Avatar name="Juan Pablo Henao" size="sm" /> },
  { value: "samuel", label: "Samuel Ortiz", detail: "312 555 0151", leading: <Avatar name="Samuel Ortiz" size="sm" /> },
];

const SERVICES: SelectOption[] = [
  { value: "cut", label: "Corte clásico", detail: "30 min · $35.000" },
  { value: "beard", label: "Perfilado de barba", detail: "20 min · $20.000" },
  { value: "combo", label: "Corte + barba", detail: "45 min · $45.000" },
  { value: "kid", label: "Corte de niño", detail: "25 min · $25.000" },
];

const CATALOG: SelectOption[] = [
  { value: "cut", label: "Corte clásico", detail: "30 min · $35.000", section: "Corte" },
  { value: "fade", label: "Degradado", detail: "45 min · $42.000", section: "Corte" },
  { value: "kid", label: "Corte de niño", detail: "25 min · $25.000", section: "Corte" },
  { value: "scissors", label: "Corte a tijera", detail: "45 min · $45.000", section: "Corte" },
  { value: "beard", label: "Perfilado de barba", detail: "20 min · $20.000", section: "Barba" },
  { value: "shave", label: "Afeitado con toalla", detail: "30 min · $30.000", section: "Barba" },
  { value: "combo", label: "Corte + barba", detail: "45 min · $45.000", section: "Combos" },
  { value: "full", label: "Servicio completo", detail: "90 min · $80.000", section: "Combos" },
  { value: "brows", label: "Cejas", detail: "10 min · $12.000", section: "Cuidado" },
  { value: "mask", label: "Mascarilla", detail: "20 min · $25.000", section: "Cuidado" },
  { value: "massage", label: "Masaje capilar", detail: "15 min · $18.000", section: "Cuidado" },
];

const BRANCHES: SelectOption[] = [
  { value: "centro", label: "Centro" },
  { value: "norte", label: "Norte" },
  { value: "chapinero", label: "Chapinero" },
];

const BRANCHES_WITH_DETAIL: SelectOption[] = [
  { value: "centro", label: "Centro", detail: "8 barberos" },
  { value: "norte", label: "Norte", detail: "5 barberos" },
  { value: "chapinero", label: "Chapinero", detail: "Cerrada por obras", disabled: true },
];

const CHANNELS: SelectOption[] = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Correo" },
  { value: "push", label: "Aviso en la app" },
];

const LOGO_COLORS = [
  { color: "#C8102E", label: "Rojo del logo" },
  { color: "#0B3D91", label: "Azul del logo" },
];

function LiveEmail() {
  const [email, setEmail] = React.useState("andres@correo");
  const isValid = /^\S+@\S+\.\S+$/.test(email);
  return (
    <Field
      label="Correo del cliente"
      required
      description="Le mandamos el recibo aquí."
      error={isValid ? undefined : "Escribe un correo completo, como andres@correo.com."}
    >
      <Input inputMode="email" value={email} onChangeText={setEmail} />
    </Field>
  );
}

function RowField() {
  const [isOn, setIsOn] = React.useState(false);
  return (
    <Field
      layout="row"
      label="Resumen semanal"
      description="Las ventas de la semana, cada lunes a las 8."
      error={isOn ? undefined : "Sin el resumen, revisa las ventas en Métricas."}
    >
      <Switch checked={isOn} onCheckedChange={setIsOn} />
    </Field>
  );
}

function FullFilterBar() {
  const [search, setSearch] = React.useState("");
  const [barber, setBarber] = React.useState<string | null>("daniela");
  const [branches, setBranches] = React.useState<string[]>(["norte"]);
  const clear = () => {
    setBarber(null);
    setBranches([]);
  };
  const applied = [
    ...BARBERS.filter((item) => item.value === barber).map((item) => ({ id: item.value, label: item.label, onRemove: () => setBarber(null) })),
    ...BRANCHES.filter((item) => branches.includes(item.value)).map((item) => ({
      id: item.value,
      label: `Sucursal ${item.label}`,
      onRemove: () => setBranches((all) => all.filter((id) => id !== item.value)),
    })),
  ];
  return (
    <View className="gap-3">
      <SearchField value={search} onChangeText={setSearch} placeholder="Nombre o celular" />
      <FilterSheet count={applied.length} noun="cliente" onClear={clear}>
        <Field label="Barbero">
          <Select options={BARBERS} value={barber} onValueChange={setBarber} inSheet />
        </Field>
        <Field label="Sucursal">
          <MultiSelect options={BRANCHES} value={branches} onValueChange={setBranches} inSheet />
        </Field>
      </FilterSheet>
      <View className="-mx-4">
        <FilterChips filters={applied} onClear={clear} />
      </View>
    </View>
  );
}

function BoardScope() {
  const [branch, setBranch] = React.useState<string | null>("centro");
  return (
    <View className="gap-2">
      <FilterSheet count={branch ? 1 : 0} noun="respuesta" onClear={() => setBranch(null)}>
        <Field label="Sucursal">
          <Select options={BRANCHES} value={branch} onValueChange={setBranch} placeholder="Todas las sucursales" inSheet />
        </Field>
      </FilterSheet>
      <Text variant="caption">28 respuestas de 140 visitas</Text>
    </View>
  );
}

function SearchOnly() {
  const [search, setSearch] = React.useState("");
  return <SearchField value={search} onChangeText={setSearch} placeholder="Buscar servicio" />;
}

function SectionWithSave() {
  const [name, setName] = React.useState("Barbería Centro");
  const [isSaved, setIsSaved] = React.useState(true);
  return (
    <FormSection
      title="Datos de la sucursal"
      description="Los clientes los ven al reservar."
      actions={<Button size="sm" disabled={isSaved} onPress={() => setIsSaved(true)}>{isSaved ? "Guardado" : "Guardar"}</Button>}
    >
      <Field label="Nombre" required>
        <Input
          value={name}
          onChangeText={(text) => {
            setName(text);
            setIsSaved(false);
          }}
        />
      </Field>
      <Field label="Cómo llegar">
        <Textarea placeholder="Al lado del parque, segundo piso." />
      </Field>
    </FormSection>
  );
}

function SectionWithSwitches() {
  const [reminder, setReminder] = React.useState(true);
  const [receipt, setReceipt] = React.useState(false);
  return (
    <FormSection title="Avisos">
      <Switch label="Recordatorio de la cita" checked={reminder} onCheckedChange={setReminder} />
      <Switch label="Recibo por correo" checked={receipt} onCheckedChange={setReceipt} />
    </FormSection>
  );
}

function ServicesPicker() {
  const [services, setServices] = React.useState<string[]>(["cut", "beard"]);
  return <MultiSelect aria-label="Servicios" options={SERVICES} value={services} onValueChange={setServices} />;
}

function BranchesPicker() {
  const [branches, setBranches] = React.useState<string[]>(["centro"]);
  return (
    <Field label="Sucursales del cupón" description="Chapinero no se puede elegir: está cerrada.">
      <MultiSelect options={BRANCHES_WITH_DETAIL} value={branches} onValueChange={setBranches} allLabel="Todas las sucursales" />
    </Field>
  );
}

function LimitedPicker() {
  const [services, setServices] = React.useState<string[]>(["cut", "beard", "combo"]);
  return (
    <Field label="Servicios destacados" error={services.length > 2 ? "Son dos como máximo: quita uno." : undefined}>
      <MultiSelect options={SERVICES} value={services} onValueChange={setServices} placeholder="Hasta dos servicios" />
    </Field>
  );
}

function ClientSearch() {
  const [client, setClient] = React.useState<string | null>("andres");
  return (
    <Field label="Cliente">
      <Select searchable options={CLIENTS} value={client} onValueChange={setClient} searchPlaceholder="Nombre o celular" />
    </Field>
  );
}

function BarberSearch() {
  const [barber, setBarber] = React.useState<string | null>(null);
  return (
    <Field label="Barbero" required error={barber ? undefined : "Elige un barbero para continuar."}>
      <Select
        searchable
        options={BARBERS_WITH_SLOT}
        value={barber}
        onValueChange={setBarber}
        placeholder="Elige un barbero"
        emptyMessage="Ningún barbero coincide"
      />
    </Field>
  );
}

function ServiceSearch() {
  const [service, setService] = React.useState<string | null>("fade");
  return <Select aria-label="Servicio" searchable options={CATALOG} value={service} onValueChange={setService} searchPlaceholder="Buscar servicio" />;
}

function BranchSelect() {
  const [branch, setBranch] = React.useState<string | null>("centro");
  return <Select aria-label="Sucursal" options={BRANCHES} value={branch} onValueChange={setBranch} />;
}

function BarberWithSlot() {
  const [barber, setBarber] = React.useState<string | null>("daniela");
  const chosen = BARBERS_WITH_SLOT.find((item) => item.value === barber);
  return (
    <Field label="Barbero" description={chosen?.detail}>
      <Select options={BARBERS_WITH_SLOT} value={barber} onValueChange={setBarber} />
    </Field>
  );
}

function ChairsField() {
  const [chairs, setChairs] = React.useState<number | null>(6);
  return (
    <Field label="Sillas de la sucursal" error={chairs !== null && chairs < 5 ? "Hay 5 barberos asignados." : undefined}>
      <NumberField value={chairs} onValueChange={setChairs} min={1} max={20} unit="sillas" />
    </Field>
  );
}

function HoursField() {
  const [hours, setHours] = React.useState<number | null>(7.5);
  return (
    <Field label="Horas del turno">
      <NumberField value={hours} onValueChange={setHours} min={0.5} max={12} step={0.5} precision={1} suffix="horas" unit="horas" />
    </Field>
  );
}

function CommissionAndPrice() {
  const [commission, setCommission] = React.useState<number | null>(40);
  const [price, setPrice] = React.useState<number | null>(35000);
  return (
    <View className="gap-section">
      <Field label="Comisión del barbero">
        <NumberField value={commission} onValueChange={setCommission} min={0} max={100} step={5} suffix="%" unit="por ciento" />
      </Field>
      <Field label="Precio">
        <NumberField value={price} onValueChange={setPrice} min={0} prefix="$" stepper="none" />
      </Field>
    </View>
  );
}

function LoginCode() {
  const [code, setCode] = React.useState("");
  return (
    <Field label="Código de verificación" description="Escribe los 6 dígitos que te mandamos por SMS.">
      <InputOtp autoFocus={false} value={code} onChange={setCode} onComplete={() => toast.success("Código completo")} />
    </Field>
  );
}

function PinCode() {
  const [pin, setPin] = React.useState("24");
  return <InputOtp autoFocus={false} length={4} mask value={pin} onChange={setPin} aria-label="PIN de la caja" />;
}

function InviteCode() {
  const [code, setCode] = React.useState("BRB7");
  return <InputOtp autoFocus={false} type="alphanumeric" value={code} onChange={setCode} aria-label="Código de invitación" />;
}

function RateVisit() {
  const [stars, setStars] = React.useState(0);
  return (
    <Field label="¿Cómo te fue con Daniela?">
      <Rating value={stars} onChange={setStars} aria-label="Tu calificación" />
    </Field>
  );
}

function ClientPhone() {
  const [phone, setPhone] = React.useState("");
  return (
    <Field label="Celular del cliente">
      <PhoneInput value={phone} onValueChange={setPhone} />
    </Field>
  );
}

function PhoneWithError() {
  const [phone, setPhone] = React.useState("+57300123");
  const isComplete = phone.length === 13;
  return (
    <Field label="Celular" description="Para confirmar la cita por SMS." error={isComplete ? undefined : "Faltan dígitos: son 10."}>
      <PhoneInput value={phone} onValueChange={setPhone} />
    </Field>
  );
}

function MexicanPhone() {
  const [phone, setPhone] = React.useState("");
  return (
    <Field label="Celular">
      <PhoneInput defaultCountry="MX" value={phone} onValueChange={setPhone} />
    </Field>
  );
}

function BrandColor() {
  const [color, setColor] = React.useState("#C8102E");
  return <ColorPicker label="Color primario" value={color} onChange={setColor} swatches={LOGO_COLORS} swatchesLabel="Colores de tu logo" />;
}

function CategoryColor() {
  const [color, setColor] = React.useState("#0F766E");
  return (
    <Field label="Color de la categoría" description="Se ve en la agenda y en los reportes.">
      <ColorPicker label="Color de la categoría" value={color} onChange={setColor} />
    </Field>
  );
}

function SearchAndFilter() {
  const [search, setSearch] = React.useState("");
  const [barber, setBarber] = React.useState<string | null>("daniela");
  return (
    <View className="gap-3">
      <SearchField value={search} onChangeText={setSearch} placeholder="Buscar cliente" />
      <FilterSheet count={barber ? 1 : 0} noun="cliente" onClear={() => setBarber(null)}>
        <Field label="Barbero">
          <Select options={BARBERS} value={barber} onValueChange={setBarber} placeholder="Cualquiera" inSheet />
        </Field>
      </FilterSheet>
    </View>
  );
}

function StatusAndPayment() {
  const [isPaid, setIsPaid] = React.useState(true);
  return (
    <FilterSheet label="Estado y pago" count={isPaid ? 1 : 0} noun="cita" onClear={() => setIsPaid(false)}>
      <Switch label="Solo pagadas" checked={isPaid} onCheckedChange={setIsPaid} />
    </FilterSheet>
  );
}

function ReminderWithIcon() {
  const [isOn, setIsOn] = React.useState(true);
  return (
    <SettingsBlock title="Recordatorios">
      <SettingsSwitch icon="notification" label="Avisar un día antes" checked={isOn} onCheckedChange={setIsOn} />
      <SettingsRow icon="clock" label="Hora del aviso" value="9:00 a. m." />
    </SettingsBlock>
  );
}

function ReminderChannel() {
  const [channel, setChannel] = React.useState("sms");
  const choose = () =>
    openSelection({ title: "Por dónde", mode: "single", options: CHANNELS, value: channel, onChange: (next) => setChannel(String(next)) });
  return (
    <SettingsBlock title="Recordatorios">
      <SettingsRow label="Por dónde" value={CHANNELS.find((item) => item.value === channel)?.label} onPress={choose} />
    </SettingsBlock>
  );
}

export const FORMS_SCENES = defineScenes({
  heading: {
    tipos: {
      default: { hug: true, render: () => <Heading level={3}>Agenda de hoy</Heading> },
      muted: { hug: true, render: () => <Heading level={5} tone="muted">Sin confirmar</Heading> },
      inverse: {
        hug: true,
        note: "Sobre una superficie oscura.",
        render: () => (
          <View className="rounded-2xl bg-text-primary p-card">
            <Heading level={4} tone="inverse">Cierre de caja</Heading>
          </View>
        ),
      },
      bold: { hug: true, render: () => <Heading level={2} weight="bold">$ 1.240.000</Heading> },
    },
    casos: {
      "page-header": {
        note: "Nivel 2 y un texto de entrada debajo. En una pantalla con cabecera del sistema, el título lo pone ella.",
        render: () => (
          <View className="gap-2">
            <Heading level={2}>Encuestas</Heading>
            <Text variant="lead">Mira cómo salió cada cliente y responde a tiempo a quien no quedó contento.</Text>
          </View>
        ),
      },
      "card-hierarchy": {
        label: "Jerarquía dentro de una tarjeta",
        note: "La tarjeta entra en nivel 4 y sus bloques bajan al 5 y al 6. El lector salta de título en título.",
        render: () => (
          <Card>
            <View className="gap-1">
              <Heading level={4}>Cierre de diciembre</Heading>
              <Text variant="muted">Del 1 al 31 de diciembre</Text>
            </View>
            <View className="gap-1">
              <Heading level={5}>Equipo</Heading>
              <Text>8 barberos en 2 sucursales.</Text>
            </View>
            <View className="gap-1">
              <Heading level={6}>Comisiones</Heading>
              <Text>Se pagan el 5 de enero.</Text>
            </View>
          </Card>
        ),
      },
      truncate: {
        note: "Una sola línea con puntos suspensivos; con la letra grande del sistema pasa a dos.",
        render: () => (
          <View className="flex-row items-center gap-3">
            <Heading level={5} truncate className="flex-1">Corte, barba y afeitado con toalla caliente</Heading>
            <Badge variant="positive">Activo</Badge>
          </View>
        ),
      },
    },
    estados: {
      full: { render: () => <Heading level={4}>Corte y barba</Heading> },
      truncate: {
        note: "`truncate`: una línea con puntos suspensivos; el ancho lo pone el contenedor.",
        render: () => (
          <View className="w-56">
            <Heading level={4} truncate>Corte, barba y afeitado con toalla</Heading>
          </View>
        ),
      },
    },
  },
  text: {
    tipos: {
      body: { hug: true, note: "El texto por defecto: 17/22, el cuerpo del teléfono.", render: () => <Text>Llega 10 minutos antes de tu cita.</Text> },
      lead: { render: () => <Text variant="lead">Quién viene, con quién y cada cuánto.</Text> },
      muted: { hug: true, render: () => <Text variant="muted">Última visita hace 3 semanas</Text> },
      label: { hug: true, render: () => <Text variant="label">Barbero asignado</Text> },
      caption: { hug: true, note: "Notas al pie y metadatos: 13/18.", render: () => <Text variant="caption">Actualizado a las 10:30 a. m.</Text> },
      code: { hug: true, note: "Referencias y códigos.", render: () => <Text variant="code">TX-08</Text> },
    },
    casos: {
      tones: {
        hug: true,
        note: "El color acompaña; la palabra dice qué pasó.",
        render: () => (
          <View className="gap-2">
            <Text tone="positive">Pagada</Text>
            <Text tone="warning">Por cobrar</Text>
            <Text tone="negative">Rechazada</Text>
          </View>
        ),
      },
      kpi: {
        hug: true,
        render: () => (
          <View>
            <Text size="xl" weight="bold" tabular>$ 1.240.000</Text>
            <Text variant="caption">Ventas de hoy</Text>
          </View>
        ),
      },
      inline: {
        note: "Un `Text` dentro de otro sigue en la misma línea.",
        render: () => <Text>Tu cita es con <Text weight="semibold">Mateo</Text> {"a las 10:30 a.\u00a0m."}</Text>,
      },
    },
    estados: {
      full: { render: () => <Text>Corte y barba con Daniela</Text> },
      truncate: {
        note: "Una línea en un sitio estrecho; con la letra grande del sistema pasa a dos.",
        render: () => (
          <View className="w-44">
            <Text truncate>Corte y barba con Daniela Osorio</Text>
          </View>
        ),
      },
    },
  },
  field: {
    tipos: {
      input: {
        note: "El caso de siempre: tocar la etiqueta enfoca el campo.",
        render: () => <Field label="Nombre"><Input defaultValue="Santiago Pérez" /></Field>,
      },
      help: {
        note: "La ayuda va debajo y el lector la dice después del nombre.",
        render: () => <Field label="Correo" description="Para enviarle el recibo."><Input inputMode="email" defaultValue="santiago@correo.com" /></Field>,
      },
      textarea: { render: () => <Field label="Notas para el barbero"><Textarea defaultValue="Degradado bajo, sin máquina en la nuca." /></Field> },
      select: {
        label: "Con Select",
        note: "La etiqueta también da el título de la lista que se abre.",
        render: () => <Field label="Barbero"><Live start="mateo">{(value, setValue) => <Select options={[{ value: "mateo", label: "Mateo" }, { value: "daniela", label: "Daniela" }]} value={value} onValueChange={setValue} />}</Live></Field>,
      },
    },
    casos: {
      basic: {
        note: "El campo toma el nombre y la ayuda sin configurar nada.",
        render: () => <Field label="Nombre de la sucursal" description="Aparece en la reserva y en los recibos."><Input placeholder="Centro" /></Field>,
      },
      validation: { note: "El mensaje toma el lugar de la ayuda. Edita el correo para verlo.", render: () => <LiveEmail /> },
      textarea: {
        render: () => (
          <Field label="Política de cancelación" disabled description="Solo el dueño puede editarla.">
            <Textarea defaultValue="Cancela con 24 horas y te devolvemos el anticipo." />
          </Field>
        ),
      },
      composed: { label: "En fila", note: "`layout=\"row\"` pone el control a la derecha y deja la ayuda o el error debajo.", render: () => <RowField /> },
    },
    estados: {
      empty: { render: () => <Field label="Nombre" description="Como lo llaman en la barbería."><Input placeholder="Andrés Gómez" /></Field> },
      filled: { render: () => <Field label="Nombre" description="Como lo llaman en la barbería."><Input defaultValue="Andrés Gómez" /></Field> },
      error: { render: () => <Field label="Correo" error="Falta la arroba: escribe un correo como andres@correo.com."><Input inputMode="email" defaultValue="andres.correo.com" /></Field> },
      disabled: { render: () => <Field label="Código de referido" disabled description="Lo pone la campaña."><Input defaultValue="CORTE10" /></Field> },
    },
  },
  "filter-bar": {
    tipos: {
      card: {
        label: "Buscador y filtros",
        note: "Encima de la lista: se busca escribiendo y lo demás va en la hoja de filtros.",
        render: () => (
          <View className="gap-3">
            <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar cliente" />}</Live>
            <FilterSheet count={0} noun="cliente" onClear={() => undefined}>
              <Field label="Barbero"><Select options={BARBERS} placeholder="Todos los barberos" inSheet /></Field>
            </FilterSheet>
          </View>
        ),
      },
      inset: { skip: "En la app los filtros van siempre en la cabecera de la lista, sin tarjeta." },
      active: {
        note: "Las fichas dicen qué filtra y se quitan una a una. «Limpiar filtros» sale con dos o más.",
        render: () => (
          <View className="gap-3">
            <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar cliente" />}</Live>
            <FilterSheet count={2} noun="cliente" onClear={() => undefined}>{null}</FilterSheet>
            <View className="-mx-4">
              <FilterChips
              filters={[
                { id: "barber", label: "Barbero: Mateo", onRemove: () => undefined },
                { id: "status", label: "Estado: Sin confirmar", onRemove: () => undefined },
              ]}
              onClear={() => undefined}
              clearLabel="Limpiar filtros"
              />
            </View>
          </View>
        ),
      },
      actions: { skip: "En la app las acciones de la lista van en la cabecera de la pantalla." },
    },
    casos: {
      complete: { label: "Búsqueda, filtros y fichas", note: "Los selectores viven en la hoja; lo elegido sale debajo como fichas.", render: () => <FullFilterBar /> },
      actions: { skip: "En la app las acciones de la lista van en la cabecera de la pantalla." },
      inset: { skip: "En la app los filtros van siempre en la cabecera de la lista, sin tarjeta." },
      scope: { note: "Lo que se elige cambia todo el tablero; la línea de abajo dice de cuánto salen las cifras.", render: () => <BoardScope /> },
      "search-only": { note: "Sin filtros queda solo el campo. «Cancelar» aparece al escribir.", render: () => <SearchOnly /> },
    },
    estados: {
      clean: {
        render: () => (
          <View className="gap-3">
            <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar cliente" />}</Live>
            <FilterSheet count={0} noun="cliente" onClear={() => undefined}>{null}</FilterSheet>
          </View>
        ),
      },
      search: { render: () => <SearchField value="Andrés" onChangeText={() => undefined} placeholder="Buscar cliente" /> },
      filtered: {
        note: "El botón cuenta los criterios y las fichas dicen cuáles son.",
        render: () => (
          <View className="gap-3">
            <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar cliente" />}</Live>
            <FilterSheet count={2} noun="cliente" onClear={() => undefined}>{null}</FilterSheet>
            <View className="-mx-4">
              <FilterChips
                filters={[
                  { id: "barber", label: "Barbero: Mateo", onRemove: () => undefined },
                  { id: "status", label: "Estado: Sin confirmar", onRemove: () => undefined },
                ]}
                onClear={() => undefined}
                clearLabel="Limpiar filtros"
              />
            </View>
          </View>
        ),
      },
    },
  },
  "form-section": {
    tipos: {
      titled: {
        note: "El título va encima del grupo y la explicación debajo, como en Ajustes.",
        render: () => (
          <FormSection title="Horario de la sucursal" description="Lo que ve el cliente al reservar.">
            <Field label="Abre"><Input defaultValue="9:00" /></Field>
            <Field label="Cierra"><Input defaultValue="19:00" /></Field>
          </FormSection>
        ),
      },
      actions: {
        render: () => (
          <FormSection title="Horario de la sucursal" description="Lo que ve el cliente al reservar." actions={<Button size="sm" variant="outline">Copiar de Norte</Button>}>
            <Field label="Abre"><Input defaultValue="9:00" /></Field>
            <Field label="Cierra"><Input defaultValue="19:00" /></Field>
          </FormSection>
        ),
      },
      bare: { render: () => <FormSection><Live start={true}>{(value, setValue) => <Switch label="Reserva online" checked={value} onCheckedChange={setValue} />}</Live></FormSection> },
    },
    casos: {
      "with-actions": { note: "El botón va a la altura del título. Edita el nombre para encenderlo.", render: () => <SectionWithSave /> },
      settings: { label: "Con interruptores", note: "Dentro cabe cualquier fila, no solo campos de texto.", render: () => <SectionWithSwitches /> },
      headless: {
        note: "Sin título ni acción queda solo la superficie con sus campos.",
        render: () => <FormSection><Field label="Código de invitación"><Input placeholder="BRB-2026" /></Field></FormSection>,
      },
    },
  },
  "multi-select": {
    tipos: {
      list: {
        note: "Abre una lista con casillas. El campo resume lo elegido en una línea.",
        render: () => <Field label="Servicios"><Live start={["cut", "beard"]}>{(value, setValue) => <MultiSelect options={SERVICES} value={value} onValueChange={setValue} />}</Live></Field>,
      },
      create: { skip: "En la app solo se elige de la lista: no se crean opciones al escribir." },
    },
    casos: {
      basic: { note: "El valor es una lista de textos; cada toque guarda al momento.", render: () => <ServicesPicker /> },
      descriptions: { note: "El detalle sale en la lista. Con todas elegidas, el campo lo dice.", render: () => <BranchesPicker /> },
      limit: { note: "El tope lo revisa la pantalla: la lista deja marcar de más y el campo lo avisa.", render: () => <LimitedPicker /> },
    },
    estados: {
      empty: { render: () => <Field label="Servicios"><Live<readonly string[]> start={[]}>{(value, setValue) => <MultiSelect options={SERVICES} value={value} onValueChange={setValue} />}</Live></Field> },
      some: { render: () => <Field label="Servicios"><Live start={["cut", "beard", "combo"]}>{(value, setValue) => <MultiSelect options={SERVICES} value={value} onValueChange={setValue} />}</Live></Field> },
      disabled: { render: () => <Field label="Servicios"><MultiSelect disabled options={SERVICES} value={["cut"]} onValueChange={() => undefined} /></Field> },
    },
  },
  "searchable-select": {
    tipos: {
      people: {
        full: true,
        note: "La lista que abre el campo: foto, nombre y celular. Se busca por los dos.",
        render: () => (
          <SelectionScreen request={{ title: "Cliente", mode: "single", options: CLIENTS, value: "santiago", onChange: () => undefined, searchPlaceholder: "Nombre o celular" }} />
        ),
      },
      services: {
        full: true,
        note: "La lista que abre el campo: duración y precio, agrupados por categoría.",
        render: () => (
          <SelectionScreen request={{ title: "Servicio", mode: "single", options: CATALOG, value: "combo", onChange: () => undefined, searchPlaceholder: "Buscar servicio" }} />
        ),
      },
    },
    casos: {
      basic: { label: "Controlado con buscador", note: "Toca el campo y escribe: se filtra por el nombre y el detalle.", render: () => <ServiceSearch /> },
      descriptions: { label: "Con detalle, requerido y opción deshabilitada", note: "El error desaparece al elegir un barbero.", render: () => <BarberSearch /> },
      leading: { label: "Con foto", note: "La foto sale en la lista; el campo enseña solo el nombre.", render: () => <ClientSearch /> },
      disabled: { render: () => <Select aria-label="Cliente" searchable disabled options={CLIENTS} value="andres" /> },
    },
    estados: {
      empty: { render: () => <Field label="Cliente"><Live<string | null> start={null}>{(value, setValue) => <Select searchable options={CLIENTS} value={value} onValueChange={setValue} placeholder="Busca un cliente" />}</Live></Field> },
      picked: { render: () => <Field label="Cliente"><Live start="julian">{(value, setValue) => <Select searchable options={CLIENTS} value={value} onValueChange={setValue} />}</Live></Field> },
      disabled: { render: () => <Field label="Cliente"><Select searchable disabled options={CLIENTS} value="julian" /></Field> },
    },
  },
  "single-select": {
    tipos: {
      field: { note: "La etiqueta da nombre al campo y título a la lista.", render: () => <Field label="Barbero"><Live start="mateo">{(value, setValue) => <Select options={BARBERS_WITH_COUNT} value={value} onValueChange={setValue} />}</Live></Field> },
      meta: { skip: "En la app el campo enseña solo el nombre; el dato va en la lista, como detalle." },
      loose: { label: "Suelto", note: "Sin `Field`: `aria-label` dice qué se elige.", render: () => <Live start="centro">{(value, setValue) => <Select aria-label="Sede" options={[{ value: "centro", label: "Sede Centro" }, { value: "norte", label: "Sede Norte" }]} value={value} onValueChange={setValue} />}</Live> },
    },
    casos: {
      basic: { note: "Hasta siete opciones de solo texto abren el menú del sistema.", render: () => <BranchSelect /> },
      descriptions: { label: "Con detalle dentro de un Field", note: "Con detalle abre la pantalla de selección. La ayuda cambia con lo elegido.", render: () => <BarberWithSlot /> },
      disabled: { render: () => <Select aria-label="Sucursal" disabled options={BRANCHES} value="norte" /> },
    },
    estados: {
      empty: { render: () => <Field label="Barbero"><Select options={BARBERS} /></Field> },
      picked: { render: () => <Field label="Barbero"><Select options={BARBERS} value="camilo" /></Field> },
      error: { render: () => <Field label="Barbero" error="Elige un barbero para continuar."><Select options={BARBERS} /></Field> },
      disabled: { render: () => <Field label="Barbero"><Select disabled options={BARBERS} value="mateo" /></Field> },
    },
  },
  "number-field": {
    tipos: {
      inline: { skip: "En la app los botones van a los lados: juntos quedan estrechos para el dedo." },
      sides: { note: "El de siempre: − a la izquierda, + a la derecha. Mantén pulsado para ir rápido.", render: () => <Field label="Sillas abiertas"><NumberField defaultValue={3} min={1} max={6} unit="sillas" /></Field> },
      none: { render: () => <Field label="Precio"><NumberField stepper="none" prefix="$" defaultValue={45000} /></Field> },
      percent: { render: () => <Field label="Comisión"><NumberField defaultValue={12.5} min={0} max={100} step={0.5} precision={1} suffix="%" unit="por ciento" /></Field> },
    },
    casos: {
      seats: { label: "Sillas de la sucursal", note: "Con tope: los botones se apagan al llegar y lo que te pases al escribir se ajusta al salir.", render: () => <ChairsField /> },
      hours: { note: "`step={0.5}` y `precision={1}` fijan el formato.", render: () => <HoursField /> },
      progress: { note: "`suffix` y `prefix` ponen la unidad. Sin botones, el precio se escribe con el teclado numérico.", render: () => <CommissionAndPrice /> },
    },
    estados: {
      empty: { render: () => <Field label="Duración"><NumberField suffix="min" unit="minutos" /></Field> },
      filled: { render: () => <Field label="Duración"><NumberField defaultValue={45} suffix="min" unit="minutos" /></Field> },
      limit: { render: () => <Field label="Duración" description="Máximo 240 minutos."><NumberField defaultValue={240} max={240} suffix="min" unit="minutos" /></Field> },
      error: { render: () => <Field label="Duración" error="El servicio dura al menos 5 minutos."><NumberField defaultValue={0} suffix="min" unit="minutos" /></Field> },
      disabled: { render: () => <Field label="Duración" disabled><NumberField defaultValue={45} suffix="min" unit="minutos" /></Field> },
    },
  },
  "input-otp": {
    tipos: {
      six: { note: "Una raya en la mitad, como llega en el SMS. El teléfono ofrece el código solo.", render: () => <InputOtp autoFocus={false} value="246" /> },
      pin: { render: () => <InputOtp autoFocus={false} length={4} mask value="12" aria-label="PIN de la caja" /> },
      alnum: { render: () => <InputOtp autoFocus={false} type="alphanumeric" value="BX7" aria-label="Código de invitación" /> },
    },
    casos: {
      login: { label: "Código para entrar", note: "`onComplete` avisa al llenar la última celda: verifica ahí, sin botón de por medio.", render: () => <LoginCode /> },
      masked: { note: "`mask` pinta puntos en vez de números. Úsalo solo si el código se repite.", render: () => <PinCode /> },
      alphanumeric: { render: () => <InviteCode /> },
      disabled: { render: () => <InputOtp autoFocus={false} disabled value="482915" /> },
    },
    estados: {
      empty: { render: () => <InputOtp autoFocus={false} value="" /> },
      partial: { render: () => <InputOtp autoFocus={false} value="246" /> },
      full: { render: () => <InputOtp autoFocus={false} value="246810" /> },
      error: {
        note: "Al fallar tiembla, vibra y se vacía; el mensaje dice qué hacer.",
        render: () => <Field label="Código de verificación" error="Ese código no es. Revisa el SMS y escríbelo otra vez."><InputOtp autoFocus={false} value="" /></Field>,
      },
      disabled: { render: () => <InputOtp autoFocus={false} disabled value="246810" /> },
    },
  },
  rating: {
    tipos: {
      input: { hug: true, note: "Estrellas grandes: toca una o desliza el dedo por encima.", render: () => <Live start={4}>{(value, setValue) => <Rating value={value} onChange={setValue} />}</Live> },
      half: { skip: "En la app se califica con estrellas enteras: media no se acierta con el dedo." },
      readonly: { hug: true, note: "El promedio de un barbero: estrellas enteras y la cifra exacta al lado.", render: () => <Rating value={4.6} caption="4,6 de 5" aria-label="Promedio de Daniela" /> },
      primary: { skip: "En la app las estrellas son siempre ámbar." },
    },
    casos: {
      satisfaction: { hug: true, label: "Satisfacción con una visita", note: "De solo lectura: `caption` dice la cifra sin contar estrellas.", render: () => <Rating value={4.2} caption="4,2 de 5" aria-label="Satisfacción con la visita" /> },
      "performance-row": {
        label: "En la fila de un barbero",
        note: "Pequeña y de solo lectura, con la cifra al lado.",
        render: () => (
          <Card className="flex-row items-center">
            <Avatar name="Daniela Osorio" size="md" />
            <View className="flex-1 gap-1">
              <Text weight="medium">Daniela Osorio</Text>
              <Rating value={4.8} caption="4,8" aria-label="Calificación de Daniela" />
            </View>
          </Card>
        ),
      },
      average: { hug: true, label: "Promedio general", note: "Talla `lg` para un dato destacado. Las estrellas se redondean; la cifra es la exacta.", render: () => <Rating size="lg" value={4.6} caption="4,6 de 5" aria-label="Promedio de la sucursal" /> },
      editable: { label: "Calificar una visita", note: "Toca una estrella o desliza el dedo: vibra en cada una.", render: () => <RateVisit /> },
    },
    estados: {
      empty: { hug: true, render: () => <Live start={0}>{(value, setValue) => <Rating value={value} onChange={setValue} />}</Live> },
      picked: { hug: true, render: () => <Live start={4}>{(value, setValue) => <Rating value={value} onChange={setValue} />}</Live> },
      readonly: { hug: true, note: "El lector dice «4.6 de 5 estrellas» y no se puede cambiar.", render: () => <Rating value={4.6} caption="4,6" /> },
      disabled: { skip: "En la app no se deshabilita: si no se puede calificar, va de solo lectura." },
    },
  },
  "phone-input": {
    tipos: {
      co: { render: () => <Field label="Celular"><Live start="+573001234567">{(value, setValue) => <PhoneInput value={value} onValueChange={setValue} />}</Live></Field> },
      mx: { note: "Cambiar el país reagrupa los dígitos. Pegar un número con prefijo lo cambia solo.", render: () => <Field label="Celular"><Live start="+525512345678">{(value, setValue) => <PhoneInput value={value} onValueChange={setValue} />}</Live></Field> },
      empty: { note: "El ejemplo enseña el formato del país.", render: () => <Field label="Celular"><Live start="">{(value, setValue) => <PhoneInput value={value} onValueChange={setValue} />}</Live></Field> },
    },
    casos: {
      candidate: { label: "Celular del cliente", note: "`onValueChange` entrega el número con su prefijo, listo para guardar.", render: () => <ClientPhone /> },
      "field-error": { note: "El error toma el lugar de la ayuda hasta que el número está completo.", render: () => <PhoneWithError /> },
      "other-country": { note: "`defaultCountry` fija el país cuando el campo empieza vacío; se cambia tocando la bandera.", render: () => <MexicanPhone /> },
      "readonly-summary": { label: "Deshabilitado, en un resumen", note: "Para mostrar el número guardado sin dejar editarlo.", render: () => <Field label="Celular registrado" disabled><PhoneInput value="+573001234567" /></Field> },
    },
    estados: {
      empty: { render: () => <Field label="Celular"><PhoneInput /></Field> },
      filled: { render: () => <Field label="Celular"><PhoneInput value="+573001234567" /></Field> },
      error: { render: () => <Field label="Celular" error="Faltan dígitos: son 10."><PhoneInput value="+57300123" /></Field> },
      disabled: { render: () => <Field label="Celular" disabled><PhoneInput value="+573001234567" /></Field> },
    },
  },
  "color-picker": {
    tipos: {
      swatches: { render: () => <Live start="#C8102E">{(value, setValue) => <ColorPicker label="Color primario" value={value} onChange={setValue} swatches={LOGO_COLORS} swatchesLabel="Colores de tu logo" />}</Live> },
      plain: { label: "Sin muestras", note: "Sin logo todavía: el código HEX. En iPhone sale el selector de color del sistema.", render: () => <Live start="#0B3D91">{(value, setValue) => <ColorPicker label="Color primario" value={value} onChange={setValue} />}</Live> },
    },
    casos: {
      brand: { note: "Arriba, los colores del logo; debajo, el código para afinarlos. La muestra elegida lleva un aro.", render: () => <BrandColor /> },
      field: { note: "`Field` pone la etiqueta y la ayuda.", render: () => <CategoryColor /> },
      popover: { skip: "En la app el selector es bajo: va a la vista, sin un botón que lo abra." },
    },
    estados: {
      logo: { render: () => <Live start="#C8102E">{(value, setValue) => <ColorPicker label="Color primario" value={value} onChange={setValue} swatches={LOGO_COLORS} swatchesLabel="Colores de tu logo" />}</Live> },
      custom: { note: "Ninguna muestra marcada: el color se escribió a mano.", render: () => <Live start="#2F855A">{(value, setValue) => <ColorPicker label="Color primario" value={value} onChange={setValue} swatches={LOGO_COLORS} swatchesLabel="Colores de tu logo" />}</Live> },
    },
  },
  "filter-panel": {
    tipos: {
      button: { hug: true, note: "Dice cuántos criterios hay puestos y abre la hoja de filtros.", render: () => <FilterSheet count={2} noun="cliente" onClear={() => undefined}>{null}</FilterSheet> },
      select: {
        label: "Una lista",
        note: "Dentro de la hoja, un criterio de una opción es un `Select` en su `Field`.",
        render: () => (
          <View className="gap-5">
            <Field label="Barbero"><Live start="mateo">{(value, setValue) => <Select options={BARBERS} value={value} onValueChange={setValue} placeholder="Cualquiera" inSheet />}</Live></Field>
            <Field label="Etapa"><Live<string | null> start={null}>{(value, setValue) => <Select options={STAGES} value={value} onValueChange={setValue} placeholder="Cualquiera" inSheet />}</Live></Field>
          </View>
        ),
      },
      switch: {
        label: "Un interruptor",
        note: "Dentro de la hoja, un criterio de sí o no.",
        render: () => (
          <View className="gap-4">
            <Live start={true}>{(value, setValue) => <Switch label="Solo VIP" description="Los que más vuelven · 12" checked={value} onCheckedChange={setValue} />}</Live>
            <Live start={false}>{(value, setValue) => <Switch label="Sin cita próxima" description="Nada agendado desde hoy · 54" checked={value} onCheckedChange={setValue} />}</Live>
          </View>
        ),
      },
      applied: { label: "FilterChips", note: "Un criterio puesto, fuera de la hoja: dice cuál es y se quita de un toque.", render: () => <View className="-mx-4"><FilterChips filters={[{ id: "barber", label: "Barbero: Mateo", onRemove: () => undefined }, { id: "client", label: "Cliente: VIP", onRemove: () => undefined }]} /></View> },
    },
    casos: {
      table: { note: "En la cabecera de una lista, debajo de la búsqueda.", render: () => <SearchAndFilter /> },
      named: { hug: true, render: () => <StatusAndPayment /> },
      outside: { note: "Lo puso un enlace o un grupo guardado: se ve igual que los demás.", render: () => <View className="-mx-4"><FilterChips filters={[{ id: "group", label: "Grupo: no han vuelto", onRemove: () => toast("Filtro quitado") }]} /></View> },
    },
    estados: {
      clean: { hug: true, note: "Sin contador.", render: () => <FilterSheet count={0} noun="cliente" onClear={() => undefined}>{null}</FilterSheet> },
      one: { hug: true, render: () => <FilterSheet count={1} noun="cliente" onClear={() => undefined}>{null}</FilterSheet> },
      open: {
        note: "Lo que lleva la hoja. El resultado cambia con cada elección; el botón dice cuántos quedan.",
        render: () => (
          <View className="gap-5">
            <Field label="Barbero"><Live start="mateo">{(value, setValue) => <Select options={BARBERS} value={value} onValueChange={setValue} inSheet />}</Live></Field>
            <Live start={true}>{(value, setValue) => <Switch label="Solo VIP" description="Los que más vuelven · 12" checked={value} onCheckedChange={setValue} />}</Live>
            <Button fullWidth>Ver 12 clientes</Button>
          </View>
        ),
      },
      empty: {
        render: () => (
          <EmptyState icon="filter" title="Ningún cliente con estos filtros" description="Quita alguno para ver más." action={<Button variant="outline">Quitar los filtros</Button>} />
        ),
      },
    },
  },
  settings: {
    tipos: {
      plain: {
        label: "Lista agrupada",
        note: "Un solo molde, como los ajustes del teléfono. La fila entera acciona su control.",
        render: () => (
          <SettingsBlock title="Recordatorios" hint="Lo que recibe el cliente antes de su cita.">
            <Live start={true}>{(value, setValue) => <SettingsSwitch label="Avisar un día antes" hint="Con la hora y el barbero." checked={value} onCheckedChange={setValue} />}</Live>
            <SettingsRow label="Segundo aviso" hint="Horas antes de la cita." value="2" onPress={() => undefined} />
          </SettingsBlock>
        ),
      },
      card: { skip: "En la app hay un solo molde: la lista agrupada ya lleva su caja." },
      action: {
        render: () => (
          <SettingsBlock title="Recordatorios" hint="Lo que recibe el cliente antes de su cita." action={<Button size="sm" variant="outline">Probar</Button>}>
            <Live start={true}>{(value, setValue) => <SettingsSwitch label="Avisar un día antes" hint="Con la hora y el barbero." checked={value} onCheckedChange={setValue} />}</Live>
            <SettingsRow label="Segundo aviso" hint="Horas antes de la cita." value="2" onPress={() => undefined} />
          </SettingsBlock>
        ),
      },
      footer: {
        render: () => (
          <SettingsBlock title="Recordatorios" hint="Lo que recibe el cliente antes de su cita." footer="Los cambios valen para las citas nuevas.">
            <Live start={true}>{(value, setValue) => <SettingsSwitch label="Avisar un día antes" checked={value} onCheckedChange={setValue} />}</Live>
            <SettingsRow label="Segundo aviso" value="2" onPress={() => undefined} />
          </SettingsBlock>
        ),
      },
    },
    casos: {
      icon: { render: () => <ReminderWithIcon /> },
      select: { note: "La fila enseña lo elegido y abre la lista al tocarla.", render: () => <ReminderChannel /> },
      button: {
        note: "Para una acción corta. Si se edita en otra pantalla, basta con `onPress`: la fila lleva su flecha.",
        render: () => (
          <SettingsBlock title="Sucursal">
            <SettingsRow label="Horario de la sucursal">
              <Button size="sm" variant="outline" onPress={() => toast("Abrir el horario")}>Editar</Button>
            </SettingsRow>
          </SettingsBlock>
        ),
      },
    },
    estados: {
      on: {
        render: () => (
          <SettingsBlock title="Recordatorios">
            <Live start={true}>{(value, setValue) => <SettingsSwitch label="Avisar un día antes" checked={value} onCheckedChange={setValue} />}</Live>
            <SettingsRow label="Por dónde" value="SMS" onPress={() => undefined} />
          </SettingsBlock>
        ),
      },
      off: {
        note: "Lo que depende de él se apaga.",
        render: () => (
          <SettingsBlock title="Recordatorios">
            <Live start={false}>{(value, setValue) => <SettingsSwitch label="Avisar un día antes" checked={value} onCheckedChange={setValue} />}</Live>
            <SettingsRow label="Por dónde" value="SMS" disabled onPress={() => undefined} />
          </SettingsBlock>
        ),
      },
      disabled: {
        note: "Se ve cómo está y la fila dice por qué no se cambia.",
        render: () => (
          <SettingsBlock title="Recordatorios">
            <SettingsSwitch label="Avisar un día antes" checked disabled disabledReason="Solo el dueño puede cambiarlo." onCheckedChange={() => undefined} />
          </SettingsBlock>
        ),
      },
    },
  },
});
