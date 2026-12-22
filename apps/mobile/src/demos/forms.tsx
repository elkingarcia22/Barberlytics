import * as React from "react";
import { View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { toast } from "~/vaho/feedback";
import { Field, FormFocusScope, Input, Label, Textarea, useFocusFirstError } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { KeyboardFooter } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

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
      <Field label="Buscar cliente">
        <Input inputMode="search" clearable placeholder="Nombre o celular" leading={<ThemaIcon name="search" size="sm" tone="muted" />} />
      </Field>
      <Field label="Celular">
        <Input inputMode="tel" placeholder="300 123 4567" />
      </Field>
      <Field label="Contraseña">
        <Input secure autoComplete="current-password" defaultValue="barberia2026" />
      </Field>
      <Field label="Sucursal">
        <Input readOnly defaultValue="Centro" />
      </Field>
    </View>
  );
}

function TextareaDemo() {
  return (
    <View className="gap-section">
      <Field label="Nota de la cita" description="La ve el barbero antes de empezar.">
        <Textarea placeholder="Degradado bajo, deja el largo arriba." />
      </Field>
      <Field label="Motivo de la queja">
        <Textarea maxLength={120} defaultValue="Esperó 25 minutos aunque llegó a su hora. Pidió que le avisemos por mensaje si hay retraso la próxima" />
      </Field>
    </View>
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

export const FORM_DEMOS: Readonly<Record<string, DemoEntry>> = {
  field: { title: "Field", Demo: FieldDemo },
  input: { title: "Input", Demo: InputDemo },
  textarea: { title: "Textarea", Demo: TextareaDemo },
  label: { title: "Label", Demo: LabelDemo },
  "crear-cliente": { title: "Crear cliente", Demo: CreateClientDemo, fullScreen: true },
};
