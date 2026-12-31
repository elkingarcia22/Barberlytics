import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import { z } from "zod";

import { ApiError, isApiError } from "@/lib/api/errors";
import { TimePicker } from "~/vaho/date";
import { toast, toastError } from "~/vaho/feedback";
import { Field, FormFocusScope, FormSheet, Input, Textarea, useFocusFirstError } from "~/vaho/forms";
import { DataList, ListItem } from "~/vaho/lists";
import { confirm } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { MultiSelect, Switch } from "~/vaho/selection";
import { Sortable } from "~/vaho/sortable";
import { FileUpload, UploadProgress, type FileItem } from "~/vaho/upload";

import { answer, RecipeStage } from "../RecipeStage";
import { defineScenes } from "./types";

// Cada pieza recibe la función que guarda: en una pantalla es la llamada a la API; aquí, `answer`.

/* ── Switch ────────────────────────────────────────────────────────────────────────────── */

function ReminderSwitch({ saveReminders }: { saveReminders: (enabled: boolean) => Promise<unknown> }) {
  const [enabled, setEnabled] = React.useState(true);
  const [pending, setPending] = React.useState(false);

  const change = async (next: boolean) => {
    setEnabled(next);
    setPending(true);
    try {
      await saveReminders(next);
    } catch (error) {
      setEnabled(!next);
      toastError(error);
    } finally {
      setPending(false);
    }
  };

  return <Switch label="Recordatorios por mensaje" checked={enabled} pending={pending} onCheckedChange={change} />;
}

/* ── ConfirmDialog ─────────────────────────────────────────────────────────────────────── */

function DeleteCoupon({ deleteCoupon }: { deleteCoupon: (id: string) => Promise<unknown> }) {
  const [pending, setPending] = React.useState(false);

  const remove = async () => {
    const accepted = await confirm({
      title: "¿Borrar el cupón BARBA20?",
      message: "Quien lo tenga guardado ya no podrá usarlo. No se puede deshacer.",
      confirmLabel: "Borrar",
      destructive: true,
    });
    if (!accepted) return;
    setPending(true);
    try {
      await deleteCoupon("barba20");
      toast.success("Cupón borrado");
    } catch (error) {
      toastError(error);
    } finally {
      setPending(false);
    }
  };

  return (
    <Button variant="outline" loading={pending} onPress={remove}>
      Borrar cupón
    </Button>
  );
}

/* ── FileUpload ────────────────────────────────────────────────────────────────────────── */

type UploadPhotos = (photos: readonly FileItem[], onProgress: (percent: number) => void) => Promise<unknown>;

function PhotoUpload({ uploadPhotos }: { uploadPhotos: UploadPhotos }) {
  const [photos, setPhotos] = React.useState<FileItem[]>([]);
  const [status, setStatus] = React.useState<"idle" | "uploading" | "error">("idle");
  const [percent, setPercent] = React.useState(0);

  const choose = (next: FileItem[]) => {
    setPhotos(next);
    setStatus("idle");
  };

  const upload = async () => {
    setPercent(0);
    setStatus("uploading");
    try {
      await uploadPhotos(photos, setPercent);
      toast.success(photos.length === 1 ? "1 foto subida" : `${photos.length} fotos subidas`);
      choose([]);
    } catch {
      setStatus("error");
    }
  };

  return (
    <View className="gap-4">
      <FileUpload files={photos} onFilesChange={choose} label="Elegir fotos" hint="Hasta 6 imágenes de 5 MB." multiple maxFiles={6} maxSizeMB={5} disabled={status === "uploading"} />
      <UploadProgress value={percent} status={status} label="Subiendo las fotos" error="No se subieron. Siguen aquí para intentarlo de nuevo." onRetry={upload} />
      {status === "error" ? null : (
        <Button fullWidth disabled={photos.length === 0} loading={status === "uploading"} onPress={upload}>
          Subir fotos
        </Button>
      )}
    </View>
  );
}

/** Avanza por tramos, para que la barra se mueva como con un archivo de verdad. */
async function uploadInSteps(photos: readonly FileItem[], failing: boolean, onProgress: (percent: number) => void) {
  for (const percent of [20, 40, 60]) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    onProgress(percent);
  }
  return answer(photos.length, failing);
}

/* ── Field ─────────────────────────────────────────────────────────────────────────────── */

const clientSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre."),
  email: z.email("Escribe un correo válido."),
});
type ClientInput = z.infer<typeof clientSchema>;
type ClientErrors = Partial<Record<keyof ClientInput, string[]>>;

const EMPTY_CLIENT: ClientInput = { name: "", email: "" };

function ClientFields({ createClient }: { createClient: (client: ClientInput) => Promise<ClientInput> }) {
  const [client, setClient] = React.useState(EMPTY_CLIENT);
  const [errors, setErrors] = React.useState<ClientErrors>({});
  const [pending, setPending] = React.useState(false);
  const focusFirstError = useFocusFirstError();

  const showErrors = (next: ClientErrors) => {
    setErrors(next);
    // El error se pinta en el siguiente render; el foco va después.
    requestAnimationFrame(() => focusFirstError());
  };

  const save = async () => {
    const parsed = clientSchema.safeParse(client);
    if (!parsed.success) return showErrors(z.flattenError(parsed.error).fieldErrors);
    setErrors({});
    setPending(true);
    try {
      const { name } = await createClient(parsed.data);
      toast.success("Cliente creado", { description: name });
      setClient(EMPTY_CLIENT);
    } catch (error) {
      const rejected = isApiError(error) ? error.fieldErrors : undefined;
      if (rejected) showErrors(rejected);
      else toastError(error);
    } finally {
      setPending(false);
    }
  };

  return (
    <View className="gap-4">
      <Field label="Nombre" required error={errors.name?.[0]}>
        <Input value={client.name} onChangeText={(name) => setClient((current) => ({ ...current, name }))} autoCapitalize="words" />
      </Field>
      <Field label="Correo" required error={errors.email?.[0]}>
        <Input value={client.email} onChangeText={(email) => setClient((current) => ({ ...current, email }))} inputMode="email" />
      </Field>
      <Button fullWidth loading={pending} onPress={save}>
        Crear cliente
      </Button>
    </View>
  );
}

function ClientForm({ createClient }: { createClient: (client: ClientInput) => Promise<ClientInput> }) {
  return (
    <FormFocusScope>
      <ClientFields createClient={createClient} />
    </FormFocusScope>
  );
}

const EMAIL_TAKEN = new ApiError({
  status: 422,
  code: "validation",
  message: "Revisa los campos marcados",
  details: { fields: { email: ["Ese correo ya es de otro cliente."] } },
});

/* ── FormSheet ─────────────────────────────────────────────────────────────────────────── */

/** El cuerpo de la ruta `nota-prueba`. */
export function NoteSheet({ saveNote }: { saveNote: (note: string) => Promise<unknown> }) {
  const [note, setNote] = React.useState("");
  const [status, setStatus] = React.useState<"editing" | "saving" | "saved">("editing");

  // Se cierra en el render siguiente, cuando la hoja ya no cuida lo escrito.
  React.useEffect(() => {
    if (status === "saved") router.back();
  }, [status]);

  const save = async () => {
    setStatus("saving");
    try {
      await saveNote(note);
      toast.success("Nota guardada");
      setStatus("saved");
    } catch (error) {
      setStatus("editing");
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet title="Agregar nota" description="Julián Torres" submitLabel="Guardar nota" disabled={!note.trim()} dirty={status === "editing" && note !== ""} pending={status === "saving"} onSubmit={save}>
      <Field label="Nota" required>
        <Textarea value={note} onChangeText={setNote} placeholder="Prefiere la máquina al 2" />
      </Field>
    </FormSheet>
  );
}

/* ── TimePicker ────────────────────────────────────────────────────────────────────────── */

const scheduleSchema = z
  .object({ opens: z.string().min(1, "Elige la hora."), closes: z.string().min(1, "Elige la hora.") })
  .refine(({ opens, closes }) => closes > opens, { path: ["closes"], message: "Tiene que cerrar después de abrir." });
type Schedule = z.infer<typeof scheduleSchema>;

function ScheduleForm({ saveSchedule }: { saveSchedule: (schedule: Schedule) => Promise<unknown> }) {
  const [schedule, setSchedule] = React.useState<Schedule>({ opens: "09:00", closes: "08:00" });
  const [errors, setErrors] = React.useState<Partial<Record<keyof Schedule, string[]>>>({});
  const [pending, setPending] = React.useState(false);

  const change = (next: Partial<Schedule>) => {
    setSchedule((current) => ({ ...current, ...next }));
    setErrors({});
  };

  const save = async () => {
    const parsed = scheduleSchema.safeParse(schedule);
    if (!parsed.success) return setErrors(z.flattenError(parsed.error).fieldErrors);
    setPending(true);
    try {
      await saveSchedule(parsed.data);
      toast.success("Horario guardado");
    } catch (error) {
      toastError(error);
    } finally {
      setPending(false);
    }
  };

  return (
    <View className="gap-4">
      <TimePicker label="Abre" value={schedule.opens} onValueChange={(opens) => change({ opens })} error={errors.opens?.[0]} disabled={pending} />
      <TimePicker label="Cierra" value={schedule.closes} onValueChange={(closes) => change({ closes })} error={errors.closes?.[0]} disabled={pending} />
      <Button fullWidth loading={pending} onPress={save}>
        Guardar horario
      </Button>
    </View>
  );
}

/* ── MultiSelect ───────────────────────────────────────────────────────────────────────── */

const BARBER_SERVICES = ["Corte clásico", "Degradado", "Barba", "Cejas", "Afeitado con toalla"].map((label) => ({ value: label, label }));

function BarberServices({ saveServices }: { saveServices: (services: string[]) => Promise<unknown> }) {
  const [saved, setSaved] = React.useState(["Corte clásico", "Barba"]);
  const [draft, setDraft] = React.useState(saved);
  const [pending, setPending] = React.useState(false);
  const isDirty = draft.join() !== saved.join();

  const save = async () => {
    setPending(true);
    try {
      await saveServices(draft);
      setSaved(draft);
      toast.success("Servicios guardados");
    } catch (error) {
      toastError(error);
    } finally {
      setPending(false);
    }
  };

  return (
    <View className="gap-4">
      <Field label="Servicios de Mateo" error={draft.length === 0 ? "Elige al menos un servicio." : undefined}>
        <MultiSelect options={BARBER_SERVICES} value={draft} onValueChange={setDraft} disabled={pending} />
      </Field>
      <Button fullWidth disabled={!isDirty || draft.length === 0} loading={pending} onPress={save}>
        Guardar servicios
      </Button>
      <Button fullWidth variant="ghost" disabled={!isDirty || pending} onPress={() => setDraft(saved)}>
        Descartar
      </Button>
    </View>
  );
}

/* ── Sortable ──────────────────────────────────────────────────────────────────────────── */

const MENU = ["Corte clásico", "Degradado", "Barba", "Cejas"];

function ServiceOrder({ saveOrder }: { saveOrder: (services: string[]) => Promise<unknown> }) {
  const [services, setServices] = React.useState(MENU);
  const [pending, setPending] = React.useState(false);

  const reorder = async (next: string[]) => {
    const previous = services;
    setServices(next);
    setPending(true);
    try {
      await saveOrder(next);
      toast.success("Orden guardado");
    } catch (error) {
      setServices(previous);
      // `Sortable` lo recibe, devuelve las filas a su sitio y da el aviso.
      throw error;
    } finally {
      setPending(false);
    }
  };

  return (
    <View className="overflow-hidden rounded-2xl border border-border/60">
      <Sortable items={services} getId={(service) => service} getLabel={(service) => service} editing={!pending} onReorder={reorder} renderItem={(service) => <ListItem title={service} />} />
    </View>
  );
}

/* ── DataList ──────────────────────────────────────────────────────────────────────────── */

interface Coupon {
  id: string;
  code: string;
  uses: number;
}

const COUPONS: Coupon[] = [
  { id: "barba20", code: "BARBA20", uses: 34 },
  { id: "amigo", code: "AMIGO", uses: 12 },
  { id: "vuelve", code: "VUELVE10", uses: 7 },
];

function CouponList({ archiveCoupon }: { archiveCoupon: (id: string) => Promise<unknown> }) {
  const [archivedIds, setArchivedIds] = React.useState<readonly string[]>([]);
  const restore = (id: string) => setArchivedIds((ids) => ids.filter((other) => other !== id));

  const archive = async ({ id, code }: Coupon) => {
    setArchivedIds((ids) => [...ids, id]);
    try {
      await archiveCoupon(id);
      toast.success("Cupón archivado", { description: code, action: { label: "Deshacer", onClick: () => restore(id) } });
    } catch (error) {
      restore(id);
      toastError(error);
    }
  };

  return (
    <DataList
      title="Cupones"
      noun="cupón"
      nounPlural="cupones"
      rows={COUPONS.filter(({ id }) => !archivedIds.includes(id))}
      getRowId={({ id }) => id}
      item={({ code, uses }) => ({ title: code, description: `${uses} usos` })}
      onRowPress={({ code }) => toast(`Abre el cupón ${code}`)}
      actions={[{ id: "archive", label: "Archivar", icon: "folderAdd", swipe: "trailing", onPress: ([coupon]) => void archive(coupon) }]}
    />
  );
}

/* ── Las escenas ───────────────────────────────────────────────────────────────────────── */

export const RECIPE_SCENES = defineScenes({
  switch: {
    datos: {
      "al-instante": {
        points: [
          "Se mueve antes de que conteste el servidor: se siente inmediato.",
          "El `catch` lo devuelve. Sin eso, la pantalla diría algo que no se guardó.",
          "`pending` lo bloquea mientras guarda, para que dos respuestas no se crucen.",
        ],
        source: ReminderSwitch,
        render: () => <RecipeStage>{(failing) => <ReminderSwitch saveReminders={(enabled) => answer(enabled, failing)} />}</RecipeStage>,
      },
    },
  },
  "confirm-dialog": {
    datos: {
      eliminar: {
        note: "La alerta del teléfono se cierra al tocar «Borrar». La espera se ve en el botón que la abrió.",
        points: [
          "`confirm` devuelve si la persona aceptó; borrar empieza después.",
          "El aviso de que se borró sale cuando contesta el servidor, no al tocar.",
          "Si falla, el botón vuelve a responder. Si se puede deshacer, no preguntes: ofrece «Deshacer».",
        ],
        source: DeleteCoupon,
        render: () => <RecipeStage>{(failing) => <DeleteCoupon deleteCoupon={(id) => answer(id, failing)} />}</RecipeStage>,
      },
    },
  },
  "file-upload": {
    datos: {
      subir: {
        label: "Subir con avance y reintento",
        note: "Elige una foto y súbela. Con «Que falle», las fotos siguen elegidas y sale «Intentar de nuevo».",
        points: [
          "`FileUpload` solo elige las fotos; subirlas y enseñar el avance es de la pantalla.",
          "La lista se vacía cuando subieron: si falla, nadie vuelve a buscar las fotos.",
          "Cambiar las fotos borra el error anterior.",
        ],
        source: PhotoUpload,
        render: () => <RecipeStage>{(failing) => <PhotoUpload uploadPhotos={(photos, onProgress) => uploadInSteps(photos, failing, onProgress)} />}</RecipeStage>,
      },
    },
  },
  field: {
    datos: {
      validacion: {
        points: [
          "El esquema de Zod valida antes de enviar: lo que se puede saber aquí no se le pregunta al servidor.",
          "El error de un campo que manda la API (`fieldErrors`) se pinta en ese campo, no en un aviso suelto.",
          "`useFocusFirstError` lleva al primer error y el lector dice cuántos hay.",
          "Si falla, lo escrito se queda; solo se limpia cuando sale bien.",
        ],
        source: ClientForm,
        render: () => <RecipeStage>{(failing) => <ClientForm createClient={(client) => answer(client, failing, EMAIL_TAKEN)} />}</RecipeStage>,
      },
    },
  },
  "form-drawer": {
    datos: {
      guardar: {
        note: "Escribe una nota y guárdala. Con «Que falle», la hoja sigue abierta y la nota sigue escrita.",
        points: [
          "La hoja es una ruta con `sheetScreenOptions`: se abre con `router.push`.",
          "`pending` bloquea el botón y el cierre mientras guarda: no hay doble envío.",
          "`router.back` solo se llama si salió bien. Si falla, la persona no vuelve a escribir.",
          "Con `dirty`, cerrar a mitad pregunta antes de perder la nota.",
        ],
        source: NoteSheet,
        render: () => (
          <RecipeStage>
            {(failing) => (
              <Button variant="outline" onPress={() => router.push({ pathname: "/nota-prueba", params: failing ? { falla: "si" } : {} })}>
                Agregar nota
              </Button>
            )}
          </RecipeStage>
        ),
      },
    },
  },
  "time-picker": {
    datos: {
      horario: {
        points: [
          "`TimePicker` trae su etiqueta y su error: no hace falta envolverlo en `Field`.",
          "«HH:mm» de 24 horas se compara como texto: `closes > opens` basta.",
          "Cambiar una hora quita el error; se vuelve a revisar al guardar.",
        ],
        source: ScheduleForm,
        render: () => <RecipeStage>{(failing) => <ScheduleForm saveSchedule={(schedule) => answer(schedule, failing)} />}</RecipeStage>,
      },
    },
  },
  "multi-select": {
    datos: {
      borrador: {
        note: "Cambia los servicios: se encienden «Guardar» y «Descartar». Si falla, tu elección se queda para intentarlo de nuevo.",
        points: [
          "Lo guardado y lo que se está editando son dos estados: descartar es volver al primero.",
          "`saved` solo cambia si salió bien, así que el botón no se apaga cuando falla.",
          "Guardar cada toque por separado mandaría una petición por opción.",
        ],
        source: BarberServices,
        render: () => <RecipeStage>{(failing) => <BarberServices saveServices={(services) => answer(services, failing)} />}</RecipeStage>,
      },
    },
  },
  sortable: {
    datos: {
      "guardar-orden": {
        note: "Arrastra un servicio desde su asa. Con «Que falle», la lista vuelve sola al orden anterior.",
        points: [
          "La lista cambia antes de que conteste el servidor, para que la fila no salte de vuelta.",
          "Si `onReorder` falla, `Sortable` devuelve las filas a su sitio y avisa.",
          "Las asas se van mientras guarda: dos cambios seguidos no se cruzan.",
          "Manda la lista completa: un «sube uno» se descuadra si alguien más la movió.",
        ],
        source: ServiceOrder,
        render: () => <RecipeStage>{(failing) => <ServiceOrder saveOrder={(services) => answer(services, failing)} />}</RecipeStage>,
      },
    },
  },
  "data-list-block": {
    datos: {
      archivar: {
        full: true,
        note: "Desliza un cupón a la izquierda y toca «Archivar». Con «Que falle», la fila vuelve sola.",
        points: [
          "Se guarda qué filas están archivadas, no una copia de la lista: dos a la vez no se pisan al deshacer.",
          "Se puede deshacer, así que no pregunta antes: actúa y lo ofrece en el aviso.",
          "En una pantalla real, «Deshacer» llama también al servidor.",
        ],
        source: CouponList,
        render: () => <RecipeStage full>{(failing) => <CouponList archiveCoupon={(id) => answer(id, failing)} />}</RecipeStage>,
      },
    },
  },
});
