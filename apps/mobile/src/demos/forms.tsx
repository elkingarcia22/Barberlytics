import * as React from "react";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { toast } from "~/vaho/feedback";
import { router } from "expo-router";

import { Field, FormFocusScope, FormSection, Input, InputOtp, Label, NumberField, PhoneInput, Stepper, Textarea, useFocusFirstError } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { KeyboardFooter } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Avatar } from "~/vaho/data-display";
import { CardSelection, Checkbox, ColorPicker, MultiSelect, RadioGroup, Rating, Select, SelectableRow, SelectMark, Switch, Toggle, ToggleGroup, type SelectOption } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { Live } from "./Live";

/** Las demos de la ola C (formularios). Se suman a DEMOS en `index.tsx`. */
export type DemoEntry = { title: string; Demo: () => React.ReactElement; fullScreen?: boolean };

function FieldDemo() {
  return (
    <View className="gap-section">
      <Field label="Nombre" description="Como lo llaman en la barbería.">
        <Input placeholder="Andrés Gómez" autoComplete="name" autoCapitalize="words" />
      </Field>
      <Field label="Correo" required error="Falta la arroba: escribe un correo como andres@correo.com.">
        <Input defaultValue="andres.correo.com" inputMode="email" />
      </Field>
      <Field label="Código de referido" disabled description="Lo pone la campaña.">
        <Input defaultValue="CORTE10" />
      </Field>
    </View>
  );
}

function InputDemo() {
  return (
    <View className="gap-section">
      <Field label="Nombre">
        <Input autoComplete="name" autoCapitalize="words" placeholder="Andrés Gómez" />
      </Field>
      <Field label="Celular">
        <Input inputMode="tel" placeholder="300 123 4567" />
      </Field>
      <Field label="Sucursal">
        <Input readOnly defaultValue="Centro" />
      </Field>
    </View>
  );
}

/** `input-group` de la web: en la app no es otra pieza, son `leading`, `prefix`, `suffix` y `secure` del Input. */
function InputGroupDemo() {
  return (
    <View className="gap-section">
      <Field label="Buscar cliente">
        <Input inputMode="search" clearable placeholder="Nombre o celular" leading={<ThemaIcon name="search" size="sm" tone="muted" />} />
      </Field>
      <Field label="Precio">
        <Input inputMode="decimal" prefix="$" suffix="COP" defaultValue="45.000" />
      </Field>
      <Field label="Contraseña">
        <Input secure autoComplete="current-password" defaultValue="clave-de-ejemplo" />
      </Field>
    </View>
  );
}

function TextareaDemo() {
  return (
    <Field label="Nota de la cita" description="La ve el barbero antes de empezar.">
      <Textarea placeholder="Degradado bajo, deja el largo arriba." />
    </Field>
  );
}

function LabelDemo() {
  return (
    <View className="gap-2">
      <Label nativeID="demo-alias">Alias en la agenda</Label>
      <Input aria-labelledby="demo-alias" placeholder="Andrés G." />
    </View>
  );
}

interface ClientDraft {
  name: string;
  phone: string;
  email: string;
  note: string;
}

function validate(draft: ClientDraft): Partial<Record<keyof ClientDraft, string>> {
  const errors: Partial<Record<keyof ClientDraft, string>> = {};
  if (!draft.name.trim()) errors.name = "Escribe el nombre del cliente.";
  if (draft.phone.replace(/\D/g, "").length < 10) errors.phone = "El celular tiene 10 dígitos.";
  if (draft.email && !/^\S+@\S+\.\S+$/.test(draft.email)) errors.email = "Revisa el correo: le falta algo.";
  return errors;
}

/** La prueba de la ola: crear un cliente con el pulgar, sin perder lo escrito. */
function CreateClientForm() {
  const [draft, setDraft] = React.useState<ClientDraft>({ name: "", phone: "", email: "", note: "" });
  const [tried, setTried] = React.useState(false);
  const errors = tried ? validate(draft) : {};
  const focusFirstError = useFocusFirstError();
  const set = (key: keyof ClientDraft) => (text: string) => setDraft((prev) => ({ ...prev, [key]: text }));

  const save = () => {
    setTried(true);
    // El error se pinta en el siguiente render; el foco va después.
    requestAnimationFrame(() => {
      if (focusFirstError()) return;
      toast.success(`${draft.name.trim()} quedó en tus clientes`);
    });
  };

  return (
    <View className="flex-1 bg-background">
      <KeyboardAwareScrollView bottomOffset={96} contentContainerStyle={{ gap: 24, padding: 16 }} keyboardShouldPersistTaps="handled">
        <Text variant="muted">Pulsa «Siguiente» en el teclado para pasar de un campo a otro.</Text>
        <Field label="Nombre" required error={errors.name}>
          <Input value={draft.name} onChangeText={set("name")} autoComplete="name" autoCapitalize="words" placeholder="Andrés Gómez" />
        </Field>
        <Field label="Celular" required error={errors.phone}>
          <Input value={draft.phone} onChangeText={set("phone")} inputMode="tel" autoComplete="tel-national" placeholder="300 123 4567" />
        </Field>
        <Field label="Correo" error={errors.email} description="Para mandarle el recibo.">
          <Input value={draft.email} onChangeText={set("email")} inputMode="email" placeholder="andres@correo.com" />
        </Field>
        <Field label="Nota">
          <Textarea value={draft.note} onChangeText={set("note")} placeholder="Prefiere tijera, no máquina." />
        </Field>
      </KeyboardAwareScrollView>
      <KeyboardFooter>
        <Button fullWidth onPress={save}>
          Crear cliente
        </Button>
      </KeyboardFooter>
    </View>
  );
}

function CreateClientDemo() {
  return (
    <FormFocusScope submitKeyHint="done">
      <CreateClientForm />
    </FormFocusScope>
  );
}

function SwitchDemo() {
  const [reminders, setReminders] = React.useState(true);
  const [online, setOnline] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  return (
    <View className="gap-2">
      <Switch label="Recordatorio por SMS" description="Un día antes de la cita." checked={reminders} onCheckedChange={setReminders} />
      <Switch
        label="Reserva en línea"
        checked={online}
        pending={saving}
        onCheckedChange={(next) => {
          setSaving(true);
          setTimeout(() => {
            setOnline(next);
            setSaving(false);
            toast.success(next ? "La reserva en línea quedó abierta" : "La reserva en línea quedó cerrada");
          }, 900);
        }}
      />
      <Switch label="Propinas en el cobro" description="Lo decide el dueño." checked disabled onCheckedChange={() => undefined} />
    </View>
  );
}

function CheckboxDemo() {
  const [terms, setTerms] = React.useState(false);
  return (
    <View className="gap-1">
      <Checkbox label="Acepta recibir promociones" description="Por SMS y correo; puede darse de baja." checked={terms} onCheckedChange={(c) => setTerms(c === true)} />
      <Live<boolean | "indeterminate"> start="indeterminate">{(value, setValue) => <Checkbox label="Todos los servicios" checked={value} onCheckedChange={setValue} />}</Live>
      <Checkbox label="Cliente menor de edad" disabled />
      <Field label="Política de datos" error="Hace falta aceptarla para crear el cliente.">
        <Checkbox label="El cliente aceptó la política de datos" />
      </Field>
    </View>
  );
}

function RadioGroupDemo() {
  const [method, setMethod] = React.useState("cash");
  return (
    <RadioGroup
      aria-label="Cómo paga"
      value={method}
      onValueChange={setMethod}
      options={[
        { value: "cash", label: "Efectivo" },
        { value: "card", label: "Tarjeta", description: "Datáfono de la sucursal." },
        { value: "transfer", label: "Transferencia" },
        { value: "wallet", label: "Saldo a favor", description: "Sin saldo disponible.", disabled: true },
      ]}
    />
  );
}

const BARBERS = [
  { id: "d", name: "Daniela Osorio", note: "Libre a las 3:30 p. m." },
  { id: "j", name: "Julián Mejía", note: "Libre a las 4:00 p. m." },
  { id: "s", name: "Santiago Ríos", note: "Sin huecos hoy" },
];

function SelectableRowDemo() {
  const [barber, setBarber] = React.useState("d");
  return (
    <View className="gap-2">
      {BARBERS.map((b) => (
        <SelectableRow
          key={b.id}
          checked={barber === b.id}
          label={b.name}
          description={b.note}
          leading={<Avatar name={b.name} size="md" />}
          disabled={b.id === "s"}
          onPress={() => setBarber(b.id)}
          below={<Text size="sm" tone="secondary">Se le avisa por la app cuando confirmes.</Text>}
        />
      ))}
    </View>
  );
}

function SelectMarkDemo() {
  return (
    <View className="flex-row flex-wrap items-center gap-4">
      <SelectMark />
      <SelectMark checked />
      <SelectMark kind="checkbox" />
      <SelectMark kind="checkbox" checked />
      <SelectMark kind="checkbox" checked="indeterminate" />
      <SelectMark checked disabled />
    </View>
  );
}

const REASONS: SelectOption[] = [
  { value: "late", label: "Llegó tarde" },
  { value: "no-show", label: "No llegó" },
  { value: "client", label: "Lo pidió el cliente" },
  { value: "barber", label: "Faltó el barbero" },
];

const TEAM: SelectOption[] = [
  "Daniela Osorio", "Julián Mejía", "Santiago Ríos", "Camilo Restrepo", "Mateo Vargas", "Andrés Gómez",
  "Felipe Cárdenas", "Juan Pablo Henao", "Nicolás Duarte", "Sebastián Lara", "Tomás Quintero", "Esteban Rojas",
].map((name, index) => ({
  value: String(index),
  label: name,
  detail: index % 3 === 0 ? "Sin huecos hoy" : `Libre a las ${3 + (index % 4)}:00 p. m.`,
  leading: <Avatar name={name} size="sm" />,
  disabled: index % 3 === 0,
  section: index < 6 ? "Centro" : "Norte",
}));

const BRANCHES: SelectOption[] = [
  { value: "centro", label: "Centro" },
  { value: "norte", label: "Norte" },
  { value: "chapinero", label: "Chapinero" },
];

function SelectDemo() {
  const [reason, setReason] = React.useState<string | null>(null);
  const [barber, setBarber] = React.useState<string | null>("1");
  const [branches, setBranches] = React.useState<string[]>(["centro"]);
  return (
    <View className="gap-section">
      <Field label="Motivo de la cancelación" description="Cuatro opciones: abre el menú del sistema.">
        <Select options={REASONS} value={reason} onValueChange={setReason} />
      </Field>
      <Field label="Barbero" description="Doce, con foto: abre la pantalla con buscador.">
        <Select options={TEAM} value={barber} onValueChange={setBarber} searchPlaceholder="Buscar barbero" />
      </Field>
      <Field label="Sucursales del cupón">
        <MultiSelect options={BRANCHES} value={branches} onValueChange={setBranches} allLabel="Todas las sucursales" />
      </Field>
    </View>
  );
}

function NumberFieldDemo() {
  const [minutes, setMinutes] = React.useState<number | null>(30);
  const [price, setPrice] = React.useState<number | null>(35000);
  const [commission, setCommission] = React.useState<number | null>(40);
  return (
    <View className="gap-section">
      <Field label="Duración" description="Mantén pulsado + para subir rápido.">
        <NumberField value={minutes} onValueChange={setMinutes} min={5} max={240} step={5} suffix="min" unit="minutos" />
      </Field>
      <Field label="Precio">
        <NumberField value={price} onValueChange={setPrice} min={0} step={1000} prefix="$" unit="pesos" />
      </Field>
      <Field label="Comisión del barbero">
        <NumberField value={commission} onValueChange={setCommission} min={0} max={100} step={5} suffix="%" unit="por ciento" />
      </Field>
    </View>
  );
}

function PhoneInputDemo() {
  const [phone, setPhone] = React.useState("+573001234567");
  return (
    <View className="gap-section">
      <Field label="Celular del cliente" description="Pega un número con +34 y cambia el país solo.">
        <PhoneInput value={phone} onValueChange={setPhone} />
      </Field>
      <Text variant="muted" tabular>Se guarda: {phone || "—"}</Text>
    </View>
  );
}

function InputOtpDemo() {
  const [failures, setFailures] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  return (
    <View className="gap-section">
      <Text variant="muted">Escribe 246810 para entrar; cualquier otro falla.</Text>
      <InputOtp
        autoFocus={false}
        disabled={busy}
        errorKey={failures}
        onComplete={(code) => {
          setBusy(true);
          setTimeout(() => {
            setBusy(false);
            if (code === "246810") toast.success("Código correcto");
            else setFailures((n) => n + 1);
          }, 600);
        }}
      />
    </View>
  );
}

function ToggleGroupDemo() {
  const [view, setView] = React.useState("day");
  const [days, setDays] = React.useState<string[]>(["mon", "tue", "wed", "thu", "fri"]);
  const [pinned, setPinned] = React.useState(false);
  return (
    <View className="gap-section">
      <ToggleGroup
        type="single"
        aria-label="Vista"
        value={view}
        onValueChange={setView}
        options={[
          { value: "day", label: "Día" },
          { value: "week", label: "Semana" },
          { value: "month", label: "Mes" },
        ]}
      />
      <ToggleGroup
        type="multiple"
        aria-label="Días que abre"
        value={days}
        onValueChange={setDays}
        options={["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map((label, i) => ({ value: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"][i], label }))}
      />
      <View className="flex-row items-center gap-3">
        <Toggle pressed={pinned} onPressedChange={setPinned} icon="flag" aria-label="Fijar la cita" />
        <Text variant="muted">{pinned ? "Cita fijada" : "Toca para fijar la cita"}</Text>
      </View>
    </View>
  );
}

function CardSelectionDemo() {
  const [pay, setPay] = React.useState<string | null>("arrive");
  return (
    <CardSelection
      aria-label="Cómo se cobra la reserva"
      value={pay}
      onValueChange={setPay}
      options={[
        { value: "arrive", label: "Al llegar", description: "El cliente paga en la sucursal." },
        { value: "deposit", label: "Anticipo", description: "Un 30 % al reservar; el resto al llegar." },
        { value: "online", label: "Todo en línea", description: "Pide tarjeta al reservar." },
      ]}
    />
  );
}

function RatingDemo() {
  const [stars, setStars] = React.useState(0);
  return (
    <View className="gap-section">
      <Rating value={4.8} caption="4,8 · 120 reseñas" />
      <Field label="¿Cómo te fue con Daniela?" description="Desliza el dedo por las estrellas.">
        <Rating value={stars} onValueChange={setStars} aria-label="Tu calificación" />
      </Field>
    </View>
  );
}

function ColorPickerDemo() {
  const [color, setColor] = React.useState("#8B5E1A");
  return (
    <Field label="Color primario">
      <ColorPicker
        value={color}
        onValueChange={setColor}
        label="Color primario"
        swatchesLabel="Del logo"
        swatches={[{ color: "#8B5E1A", label: "Cobre" }, { color: "#1F2937", label: "Carbón" }, { color: "#B45309", label: "Ámbar" }]}
      />
    </Field>
  );
}

function FormSectionDemo() {
  const [deposit, setDeposit] = React.useState(true);
  return (
    <View className="gap-section">
      <FormSection title="Reserva en línea" description="El anticipo se devuelve si cancela con 24 horas.">
        <Switch label="Pedir anticipo" checked={deposit} onCheckedChange={setDeposit} />
        <Field label="Porcentaje">
          <NumberField defaultValue={30} min={0} max={100} step={5} suffix="%" unit="por ciento" />
        </Field>
      </FormSection>
    </View>
  );
}

function StepperDemo() {
  const [step, setStep] = React.useState(1);
  const steps = [
    { id: "s", label: "Servicios" },
    { id: "b", label: "Barbero" },
    { id: "h", label: "Hora" },
    { id: "c", label: "Confirmar" },
  ];
  return (
    <View className="gap-section">
      <Stepper steps={steps} current={step} />
      <View className="flex-row gap-2">
        <Button variant="outline" onPress={() => setStep((s) => Math.max(0, s - 1))}>Atrás</Button>
        <Button onPress={() => setStep((s) => Math.min(steps.length - 1, s + 1))}>Siguiente</Button>
      </View>
    </View>
  );
}

function FormSheetDemo() {
  return (
    <View className="gap-3">
      <Text variant="muted">Abre un reembolso en dos pasos. Escribe algo y cierra con el gesto: pide confirmar.</Text>
      <Button onPress={() => router.push("/formulario-prueba")}>Abrir el formulario</Button>
    </View>
  );
}

export const FORM_DEMOS: Readonly<Record<string, DemoEntry>> = {
  field: { title: "Field", Demo: FieldDemo },
  input: { title: "Input", Demo: InputDemo },
  "input-group": { title: "Input con complementos", Demo: InputGroupDemo },
  textarea: { title: "Textarea", Demo: TextareaDemo },
  label: { title: "Label", Demo: LabelDemo },
  switch: { title: "Switch", Demo: SwitchDemo },
  checkbox: { title: "Checkbox", Demo: CheckboxDemo },
  "radio-group": { title: "RadioGroup", Demo: RadioGroupDemo },
  "selectable-row": { title: "SelectableRow", Demo: SelectableRowDemo },
  "select-mark": { title: "SelectMark", Demo: SelectMarkDemo },
  select: { title: "Select", Demo: SelectDemo },
  "multi-select": { title: "MultiSelect", Demo: SelectDemo },
  "number-field": { title: "NumberField", Demo: NumberFieldDemo },
  "phone-input": { title: "PhoneInput", Demo: PhoneInputDemo },
  "input-otp": { title: "InputOtp", Demo: InputOtpDemo },
  "toggle-group": { title: "ToggleGroup", Demo: ToggleGroupDemo },
  toggle: { title: "Toggle", Demo: ToggleGroupDemo },
  "card-selection": { title: "CardSelection", Demo: CardSelectionDemo },
  "option-tile": { title: "OptionTile", Demo: CardSelectionDemo },
  rating: { title: "Rating", Demo: RatingDemo },
  "color-picker": { title: "ColorPicker", Demo: ColorPickerDemo },
  "form-section": { title: "FormSection", Demo: FormSectionDemo },
  stepper: { title: "Stepper", Demo: StepperDemo },
  "form-drawer": { title: "FormDrawer", Demo: FormSheetDemo },
  "crear-cliente": { title: "Crear cliente", Demo: CreateClientDemo, fullScreen: true },
};
