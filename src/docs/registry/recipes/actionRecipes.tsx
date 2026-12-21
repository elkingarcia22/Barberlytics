import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { UploadProgress, UploadZone } from "@/components/upload";
import { toastError } from "@/lib/query";
import type { DocRecipe } from "../types";
import { answer, failWhen, RecipeStage } from "./_server";

/* ── Switch ────────────────────────────────────────────────────────────────────────────── */

function ReminderSwitch({ failing }: { failing: boolean }) {
  const [enabled, setEnabled] = React.useState(true);
  const id = React.useId();
  const save = useMutation({
    mutationFn: (next: boolean) => answer(next, failWhen(failing)),
    onMutate: (next) => setEnabled(next),
    onError: (error, next) => {
      setEnabled(!next);
      toastError(error);
    },
  });

  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id}>Recordatorios por mensaje</Label>
      <Switch id={id} checked={enabled} disabled={save.isPending} onCheckedChange={(next) => save.mutate(next)} />
    </div>
  );
}

export const switchRecipe: DocRecipe = {
  id: "al-instante",
  title: "Cambia al instante y vuelve si falla",
  description: "El interruptor se mueve sin esperar. Con «Que falle», regresa a donde estaba y lo avisa.",
  points: [
    "`onMutate` lo mueve antes de que conteste el servidor: se siente inmediato.",
    "`onError` lo devuelve. Sin eso, la pantalla diría algo que no se guardó.",
    "Mientras guarda no se toca, para que dos respuestas no se crucen.",
  ],
  code: `const [enabled, setEnabled] = React.useState(settings.reminders);

const save = useMutation({
  mutationFn: saveReminders,
  onMutate: (next) => setEnabled(next),
  onError: (error, next) => {
    setEnabled(!next);
    toastError(error);
  },
});

<Label htmlFor="reminders">Recordatorios por mensaje</Label>
<Switch id="reminders" checked={enabled} disabled={save.isPending} onCheckedChange={(next) => save.mutate(next)} />`,
  render: () => <RecipeStage>{(failing) => <ReminderSwitch failing={failing} />}</RecipeStage>,
};

/* ── ConfirmDialog ─────────────────────────────────────────────────────────────────────── */

function DeleteCoupon({ failing }: { failing: boolean }) {
  const [open, setOpen] = React.useState(false);
  const remove = useMutation({
    mutationFn: (id: string) => answer(id, failWhen(failing)),
    onSuccess: () => {
      setOpen(false);
      toast.success("Cupón borrado");
    },
    onError: toastError,
  });

  return (
    <>
      <Button variant="outline" className="self-center" onClick={() => setOpen(true)}>
        Borrar cupón
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => !remove.isPending && setOpen(next)}
        variant="destructive"
        title="¿Borrar el cupón BARBA20?"
        description="Quien lo tenga guardado ya no podrá usarlo. No se puede deshacer."
        confirmLabel="Borrar"
        loading={remove.isPending}
        onConfirm={() => remove.mutate("barba20")}
      />
    </>
  );
}

export const confirmDialogRecipe: DocRecipe = {
  id: "eliminar",
  title: "Borrar y esperar la respuesta",
  description: "El diálogo se queda mientras se borra. Si falla, sigue abierto para intentarlo de nuevo.",
  points: [
    "`loading` bloquea los botones; `onOpenChange` tampoco deja cerrar con Escape a mitad.",
    "Se cierra en `onSuccess`, no al pulsar: confirmar no es lo mismo que haberlo hecho.",
    "Si se puede deshacer, no preguntes: hazlo y ofrece «Deshacer».",
  ],
  code: `const [open, setOpen] = React.useState(false);

const remove = useMutation({
  mutationFn: deleteCoupon,
  onSuccess: () => {
    setOpen(false);
    toast.success("Cupón eliminado");
  },
  onError: toastError,
});

<ConfirmDialog
  open={open}
  onOpenChange={(next) => !remove.isPending && setOpen(next)}
  variant="destructive"
  title="¿Borrar el cupón BARBA20?"
  description="Quien lo tenga guardado ya no podrá usarlo. No se puede deshacer."
  confirmLabel="Borrar"
  loading={remove.isPending}
  onConfirm={() => remove.mutate(coupon.id)}
/>`,
  render: () => <RecipeStage>{(failing) => <DeleteCoupon failing={failing} />}</RecipeStage>,
};

/* ── UploadZone ────────────────────────────────────────────────────────────────────────── */

/** Avanza por tramos, para que la barra avance como con un archivo de verdad. */
async function uploadInSteps(files: File[], failing: boolean, onProgress: (percent: number) => void) {
  for (const percent of [20, 40, 60]) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    onProgress(percent);
  }
  return answer(files.length, failWhen(failing));
}

function PhotoUpload({ failing }: { failing: boolean }) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [percent, setPercent] = React.useState(0);
  const upload = useMutation({
    mutationFn: (selected: File[]) => uploadInSteps(selected, failing, setPercent),
    onMutate: () => setPercent(0),
    onSuccess: (count) => {
      toast.success(count === 1 ? "1 foto subida" : `${count} fotos subidas`);
      setFiles([]);
    },
  });

  return (
    <div className="space-y-4">
      <UploadZone
        value={files}
        onChange={(next) => {
          setFiles(next);
          upload.reset();
        }}
        accept="image/*"
        multiple
        maxFiles={6}
        maxSizeMB={5}
        idleText="Arrastra las fotos o elígelas"
        activeText="Suéltalas aquí"
        description="Hasta 6 imágenes de 5 MB."
        disabled={upload.isPending}
      />
      {(upload.isPending || upload.isError) && (
        <UploadProgress value={percent} status={upload.isError ? "error" : "uploading"} label="Subiendo las fotos" error="No se subieron. Siguen aquí para intentarlo de nuevo." />
      )}
      <Button disabled={files.length === 0 || upload.isPending} onClick={() => upload.mutate(files)}>
        {upload.isError ? "Intentar de nuevo" : "Subir fotos"}
      </Button>
    </div>
  );
}

export const uploadZoneRecipe: DocRecipe = {
  id: "subir",
  title: "Subir con avance y reintento",
  description: "Elige una imagen y súbela. Con «Que falle», los archivos siguen elegidos y el botón pasa a «Intentar de nuevo».",
  points: [
    "`UploadZone` solo elige los archivos; subirlos y enseñar el avance es de la pantalla.",
    "La lista se vacía en `onSuccess`: si falla, nadie vuelve a buscar las fotos.",
    "Cambiar los archivos borra el error anterior (`upload.reset()`).",
  ],
  code: `const [files, setFiles] = React.useState<File[]>([]);
const [percent, setPercent] = React.useState(0);

const upload = useMutation({
  mutationFn: (selected: File[]) => uploadPhotos(selected, { onProgress: setPercent }),
  onMutate: () => setPercent(0),
  onSuccess: (count) => {
    toast.success(count === 1 ? "1 foto subida" : \`\${count} fotos subidas\`);
    setFiles([]);
  },
});

<UploadZone
  value={files}
  onChange={(next) => {
    setFiles(next);
    upload.reset();
  }}
  accept="image/*"
  multiple
  maxFiles={6}
  maxSizeMB={5}
  idleText="Arrastra las fotos o elígelas"
  activeText="Suéltalas aquí"
  disabled={upload.isPending}
/>
{(upload.isPending || upload.isError) && (
  <UploadProgress
    value={percent}
    status={upload.isError ? "error" : "uploading"}
    label="Subiendo las fotos"
    error="No se subieron. Siguen aquí para intentarlo de nuevo."
  />
)}
<Button disabled={files.length === 0 || upload.isPending} onClick={() => upload.mutate(files)}>
  {upload.isError ? "Intentar de nuevo" : "Subir fotos"}
</Button>`,
  render: () => <RecipeStage>{(failing) => <PhotoUpload failing={failing} />}</RecipeStage>,
};
