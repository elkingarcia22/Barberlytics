import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/Field";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";

const PHONE_DIGITS = /^\d{10}$/;

const clientSchema = z.object({
  name: z.string().trim().min(3, "Con al menos 3 letras se entiende mejor."),
  phone: z.string().regex(PHONE_DIGITS, "El celular lleva 10 dígitos, sin espacios."),
  email: z.union([z.literal(""), z.email("Revisa el correo: parece que le falta algo.")]),
});

type ClientForm = z.infer<typeof clientSchema>;

const FIELDS = [
  { name: "name", label: "Nombre" },
  { name: "phone", label: "Celular" },
  { name: "email", label: "Correo" },
] as const;

/**
 * El patrón real: Zod es el contrato, react-hook-form lo aplica en modo `onTouched` (valida al
 * salir del campo y, desde ahí, mientras se corrige) y Field pinta el error.
 */
export function ValidationDemo() {
  const form = useForm<ClientForm>({ resolver: zodResolver(clientSchema), mode: "onTouched", defaultValues: { name: "", phone: "", email: "" } });
  const { errors, touchedFields, isSubmitted } = form.formState;

  const onSubmit = (values: ClientForm) => {
    toast.success(`${values.name} quedó registrado`, { description: "Ya puedes agendarle su primera cita." });
    form.reset();
  };

  const statusOf = (name: keyof ClientForm) => {
    if (errors[name]) return { label: "Con error", tone: "bg-destructive/15 text-destructive-text" };
    if (touchedFields[name] || isSubmitted) return { label: "Bien", tone: "bg-success/15 text-success-text" };
    return { label: "Sin tocar", tone: "bg-muted text-text-muted" };
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <VisualStage className="min-h-[420px]">
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4 rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
          <p className="text-sm font-semibold text-text-primary">Nuevo cliente</p>
          <Field label="Nombre" required error={errors.name?.message}>
            <Input placeholder="Andrés Gómez" autoComplete="off" {...form.register("name")} />
          </Field>
          <Field label="Celular" required description="Ahí le llega el recordatorio por SMS." error={errors.phone?.message}>
            <Input placeholder="3001234567" inputMode="tel" autoComplete="off" {...form.register("phone")} />
          </Field>
          <Field label="Correo" description="Opcional." error={errors.email?.message}>
            <Input placeholder="andres@correo.com" type="email" autoComplete="off" {...form.register("email")} />
          </Field>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => form.reset()}>
              Cancelar
            </Button>
            <Button type="submit">Guardar cliente</Button>
          </div>
        </form>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">Escribe, sal del campo o toca «Guardar»</span>
      </VisualStage>
      <div className="flex flex-col gap-3">
        <ul className="space-y-1.5">
          {FIELDS.map((item) => {
            const status = statusOf(item.name);
            return (
              <li key={item.name} className="flex items-center justify-between rounded-xl border border-border/60 bg-card/70 px-4 py-2.5 text-sm">
                <span className="text-text-primary">{item.label}</span>
                <span key={status.label} className={cn("dos-rise rounded-full px-2 py-0.5 text-[11px] font-semibold", status.tone)}>
                  {status.label}
                </span>
              </li>
            );
          })}
        </ul>
        <ol className="space-y-2.5 px-1 text-sm text-text-secondary">
          {[
            "Mientras escribe la primera vez, no se valida.",
            "Al salir del campo, se valida y el error aparece debajo.",
            "Desde ahí, el error se va en cuanto queda bien.",
            "Al enviar, se valida todo y el foco va al primer error.",
          ].map((text, i) => (
            <li key={text} className="flex items-start gap-2.5">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[10px] font-bold text-primary">{i + 1}</span>
              {text}
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-2 px-1 text-xs text-text-muted">
          <ThemaIcon name="code" className="mt-0.5 size-3.5 shrink-0" />
          useForm(&#123; resolver: zodResolver(esquema), mode: &quot;onTouched&quot; &#125;)
        </p>
      </div>
    </div>
  );
}
