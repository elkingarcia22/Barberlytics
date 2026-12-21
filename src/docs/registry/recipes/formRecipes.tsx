import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormDrawer } from "@/components/blocks";
import { TimePicker } from "@/components/date";
import { Field, MultiSelect } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, isApiError } from "@/lib/api";
import { toastError } from "@/lib/query";
import type { DocRecipe } from "../types";
import { answer, failWhen, RecipeStage } from "./_server";

/* ── Field ─────────────────────────────────────────────────────────────────────────────── */

const clientSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre."),
  email: z.email("Escribe un correo válido."),
});
type ClientInput = z.infer<typeof clientSchema>;

const EMAIL_TAKEN = new ApiError({
  status: 422,
  code: "validation",
  message: "Revisa los campos marcados",
  details: { fields: { email: ["Ese correo ya es de otro cliente."] } },
});

function ClientForm({ failing }: { failing: boolean }) {
  const form = useForm<ClientInput>({ resolver: zodResolver(clientSchema), defaultValues: { name: "", email: "" } });
  const { errors } = form.formState;
  const save = useMutation({
    mutationFn: (input: ClientInput) => answer(input, failWhen(failing, EMAIL_TAKEN)),
    onSuccess: ({ name }) => {
      toast.success("Cliente creado", { description: name });
      form.reset();
    },
    onError: (error) => {
      const taken = isApiError(error) ? error.fieldErrors?.email?.[0] : undefined;
      if (taken) form.setError("email", { message: taken }, { shouldFocus: true });
      else toastError(error);
    },
  });

  return (
    <form noValidate className="space-y-4" onSubmit={form.handleSubmit((input) => save.mutate(input))}>
      <Field label="Nombre" required error={errors.name?.message}>
        <Input autoComplete="off" {...form.register("name")} />
      </Field>
      <Field label="Correo" required error={errors.email?.message}>
        <Input type="email" autoComplete="off" {...form.register("email")} />
      </Field>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Creando…" : "Crear cliente"}
      </Button>
    </form>
  );
}

export const fieldRecipe: DocRecipe = {
  id: "validacion",
  title: "Formulario con validación",
  description: "Envíalo vacío: cada campo dice lo suyo. Con «Que falle», el servidor rechaza el correo y el error vuelve a ese campo.",
  points: [
    "El esquema de Zod valida antes de enviar: lo que se puede saber aquí no se le pregunta al servidor.",
    "El error de un campo que manda la API (`fieldErrors`) se pinta en ese campo, no en un aviso suelto.",
    "Si falla, lo escrito se queda; solo se limpia cuando sale bien.",
  ],
  code: `const clientSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre."),
  email: z.email("Escribe un correo válido."),
});

const form = useForm({ resolver: zodResolver(clientSchema), defaultValues: { name: "", email: "" } });
const { errors } = form.formState;

const save = useMutation({
  mutationFn: createClient,
  onSuccess: ({ name }) => {
    toast.success("Cliente creado", { description: name });
    form.reset();
  },
  onError: (error) => {
    const taken = isApiError(error) ? error.fieldErrors?.email?.[0] : undefined;
    if (taken) form.setError("email", { message: taken }, { shouldFocus: true });
    else toastError(error);
  },
});

<form noValidate onSubmit={form.handleSubmit((input) => save.mutate(input))}>
  <Field label="Nombre" required error={errors.name?.message}>
    <Input {...form.register("name")} />
  </Field>
  <Field label="Correo" required error={errors.email?.message}>
    <Input type="email" {...form.register("email")} />
  </Field>
  <Button type="submit" disabled={save.isPending}>
    {save.isPending ? "Creando…" : "Crear cliente"}
  </Button>
</form>`,
  render: () => <RecipeStage>{(failing) => <ClientForm failing={failing} />}</RecipeStage>,
};

/* ── FormDrawer ────────────────────────────────────────────────────────────────────────── */

function NoteDrawer({ failing }: { failing: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const close = () => {
    setOpen(false);
    setNote("");
  };
  const save = useMutation({
    mutationFn: (text: string) => answer(text, failWhen(failing)),
    onSuccess: () => {
      toast.success("Nota guardada");
      close();
    },
    onError: toastError,
  });

  return (
    <>
      <Button variant="outline" className="self-center" onClick={() => setOpen(true)}>
        Agregar nota
      </Button>
      <FormDrawer
        open={open}
        onClose={close}
        title="Agregar nota"
        description="Julián Torres"
        submitLabel="Guardar nota"
        disabled={!note.trim()}
        pending={save.isPending}
        onSubmit={() => save.mutate(note)}
      >
        <Field label="Nota" required>
          <Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Prefiere la máquina al 2" />
        </Field>
      </FormDrawer>
    </>
  );
}

export const formDrawerRecipe: DocRecipe = {
  id: "guardar",
  title: "Guardar y cerrar solo si salió bien",
  description: "Escribe una nota y guárdala. Con «Que falle», el cajón sigue abierto y la nota sigue escrita.",
  points: [
    "`pending` bloquea el pie y el cierre mientras se guarda: no hay doble envío.",
    "`close` solo se llama en `onSuccess`. Si falla, la persona no vuelve a escribir.",
    "Cerrar limpia lo escrito, también al cancelar.",
  ],
  code: `const [open, setOpen] = React.useState(false);
const [note, setNote] = React.useState("");
const close = () => {
  setOpen(false);
  setNote("");
};

const save = useMutation({
  mutationFn: saveNote,
  onSuccess: () => {
    toast.success("Nota guardada");
    close();
  },
  onError: toastError,
});

<FormDrawer
  open={open}
  onClose={close}
  title="Agregar nota"
  description="Julián Torres"
  submitLabel="Guardar nota"
  disabled={!note.trim()}
  pending={save.isPending}
  onSubmit={() => save.mutate(note)}
>
  <Field label="Nota" required>
    <Textarea value={note} onChange={(event) => setNote(event.target.value)} />
  </Field>
</FormDrawer>`,
  render: () => <RecipeStage>{(failing) => <NoteDrawer failing={failing} />}</RecipeStage>,
};

/* ── TimePicker ────────────────────────────────────────────────────────────────────────── */

const scheduleSchema = z
  .object({ opens: z.string().min(1, "Elige la hora."), closes: z.string().min(1, "Elige la hora.") })
  .refine(({ opens, closes }) => closes > opens, { path: ["closes"], message: "Tiene que cerrar después de abrir." });
type ScheduleInput = z.infer<typeof scheduleSchema>;

function ScheduleForm({ failing }: { failing: boolean }) {
  const form = useForm<ScheduleInput>({ resolver: zodResolver(scheduleSchema), defaultValues: { opens: "09:00", closes: "08:00" } });
  const { errors } = form.formState;
  const save = useMutation({
    mutationFn: (input: ScheduleInput) => answer(input, failWhen(failing)),
    onSuccess: (saved) => {
      toast.success("Horario guardado", { description: `De ${saved.opens} a ${saved.closes}` });
      form.reset(saved);
    },
    onError: toastError,
  });

  return (
    <form noValidate className="space-y-4" onSubmit={form.handleSubmit((input) => save.mutate(input))}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="opens"
          render={({ field }) => (
            <Field label="Abre" error={errors.opens?.message}>
              <TimePicker value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="closes"
          render={({ field }) => (
            <Field label="Cierra" error={errors.closes?.message}>
              <TimePicker value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
      </div>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Guardando…" : "Guardar horario"}
      </Button>
    </form>
  );
}

export const timePickerRecipe: DocRecipe = {
  id: "horario",
  title: "Abre y cierra, en un formulario",
  description: "Guarda tal como está: cierra antes de abrir y lo dice en su campo. Corrígelo y vuelve a guardar.",
  points: [
    "Con React Hook Form, `TimePicker` va dentro de `Controller`: entrega el valor, no el evento.",
    "«HH:mm» de 24 horas se compara como texto: `closes > opens` basta.",
    "Al salir bien, `form.reset(saved)` deja lo guardado como punto de partida.",
  ],
  code: `const scheduleSchema = z
  .object({ opens: z.string().min(1, "Elige la hora."), closes: z.string().min(1, "Elige la hora.") })
  .refine(({ opens, closes }) => closes > opens, {
    path: ["closes"],
    message: "Tiene que cerrar después de abrir.",
  });

const form = useForm({ resolver: zodResolver(scheduleSchema), defaultValues: schedule });
const { errors } = form.formState;

const save = useMutation({
  mutationFn: saveSchedule,
  onSuccess: (saved) => {
    toast.success("Horario guardado");
    form.reset(saved);
  },
  onError: toastError,
});

<form noValidate onSubmit={form.handleSubmit((input) => save.mutate(input))}>
  <Controller
    control={form.control}
    name="opens"
    render={({ field }) => (
      <Field label="Abre" error={errors.opens?.message}>
        <TimePicker value={field.value} onChange={field.onChange} />
      </Field>
    )}
  />
  {/* «Cierra» es igual, con name="closes" */}
  <Button type="submit" disabled={save.isPending}>Guardar horario</Button>
</form>`,
  render: () => <RecipeStage>{(failing) => <ScheduleForm failing={failing} />}</RecipeStage>,
};

/* ── MultiSelect ───────────────────────────────────────────────────────────────────────── */

const SERVICES = ["Corte clásico", "Degradado", "Barba", "Cejas", "Afeitado con toalla"].map((label) => ({ value: label, label }));

function BarberServices({ failing }: { failing: boolean }) {
  const [saved, setSaved] = React.useState(["Corte clásico", "Barba"]);
  const [draft, setDraft] = React.useState(saved);
  const isDirty = draft.join() !== saved.join();
  const save = useMutation({
    mutationFn: (services: string[]) => answer(services, failWhen(failing)),
    onSuccess: (services) => {
      setSaved(services);
      toast.success("Servicios guardados");
    },
    onError: toastError,
  });

  return (
    <div className="space-y-4">
      <Field label="Servicios de Mateo" error={draft.length === 0 ? "Elige al menos un servicio." : undefined}>
        <MultiSelect options={SERVICES} value={draft} onValueChange={setDraft} disabled={save.isPending} />
      </Field>
      <div className="flex gap-2">
        <Button disabled={!isDirty || draft.length === 0 || save.isPending} onClick={() => save.mutate(draft)}>
          {save.isPending ? "Guardando…" : "Guardar servicios"}
        </Button>
        <Button variant="ghost" disabled={!isDirty || save.isPending} onClick={() => setDraft(saved)}>
          Descartar
        </Button>
      </div>
    </div>
  );
}

export const multiSelectRecipe: DocRecipe = {
  id: "borrador",
  title: "Elegir, guardar o descartar",
  description: "Cambia los servicios: aparecen «Guardar» y «Descartar». Si falla, tu elección se queda para intentarlo de nuevo.",
  points: [
    "Lo guardado y lo que se está editando son dos estados: descartar es volver al primero.",
    "`saved` solo cambia en `onSuccess`, así que el botón no se apaga si el guardado falló.",
    "Guardar cada clic por separado mandaría una petición por opción.",
  ],
  code: `const [saved, setSaved] = React.useState(barber.services);
const [draft, setDraft] = React.useState(saved);
const isDirty = draft.join() !== saved.join();

const save = useMutation({
  mutationFn: saveServices,
  onSuccess: (services) => {
    setSaved(services);
    toast.success("Servicios guardados");
  },
  onError: toastError,
});

<Field label="Servicios de Mateo" error={draft.length === 0 ? "Elige al menos un servicio." : undefined}>
  <MultiSelect options={services} value={draft} onValueChange={setDraft} disabled={save.isPending} />
</Field>
<Button disabled={!isDirty || draft.length === 0 || save.isPending} onClick={() => save.mutate(draft)}>
  Guardar servicios
</Button>
<Button variant="ghost" disabled={!isDirty || save.isPending} onClick={() => setDraft(saved)}>
  Descartar
</Button>`,
  render: () => <RecipeStage>{(failing) => <BarberServices failing={failing} />}</RecipeStage>,
};
