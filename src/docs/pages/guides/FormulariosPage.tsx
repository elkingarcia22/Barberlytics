import { ThemaIcon } from "@/icons";
import { CodeBlock } from "../../components/CodeBlock";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { FieldAnatomy, GroupDemo, OrientationDemo } from "./formularios/FormulariosUso";
import { ValidationDemo } from "./formularios/ValidationDemo";
import { ConditionalDemo, LongFormsDecision, StepperDemo } from "./formularios/LongForms";
import { SETTINGS_CODE, SettingsDemo } from "./formularios/AjustesDemo";
import { FormRules } from "./formularios/FormRules";

const FIELD_CODE = `<Field label="Celular del cliente" description="Diez dígitos, sin espacios." required>
  <Input inputMode="tel" placeholder="3001234567" />
</Field>

<Field label="Correo" error="Revisa el correo: parece que le falta algo.">
  <Input defaultValue="andres@" />   {/* Field le pone aria-invalid y aria-describedby */}
</Field>`;

const FORM_CODE = `// react-hook-form + zod: el esquema es el contrato; Field pinta el error
const clienteSchema = z.object({
  nombre: z.string().trim().min(3, "Con al menos 3 letras se entiende mejor."),
  celular: z.string().regex(/^\\d{10}$/, "El celular lleva 10 dígitos, sin espacios."),
});

const form = useForm({ resolver: zodResolver(clienteSchema), mode: "onTouched" });

<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
  <FormSection title="Datos del cliente" description="Lo que ve el barbero en la cita.">
    <Field label="Nombre" required error={form.formState.errors.nombre?.message}>
      <Input {...form.register("nombre")} />
    </Field>
  </FormSection>
  <div className="flex justify-end gap-2">
    <Button variant="outline" type="button">Cancelar</Button>
    <Button type="submit">Guardar cliente</Button>
  </div>
</form>`;

const WINDOW_CODE = `<FormDrawer
  as="modal"                       // sin esto, un cajón
  open={open}
  onClose={cerrar}
  title="Agregar etiqueta"
  submitLabel="Guardar etiqueta"
  disabled={!texto.trim()}
  pending={guardar.isPending}
  onSubmit={() => guardar.mutate(texto, { onSuccess: cerrar, onError: toastError })}
>
  <Field label="Etiqueta" required><Input value={texto} onChange={…} /></Field>
</FormDrawer>`;

const STEPPER_CODE = `<Stepper
  steps={[{ id: "servicio", label: "Servicio" }, { id: "barbero", label: "Barbero" }, { id: "hora", label: "Hora" }, { id: "revisar", label: "Revisar" }]}
  current={paso}
  onStepClick={(i) => i < paso && setPaso(i)}   // solo se vuelve a pasos ya hechos
/>`;

const AI_BRIEF = `Formularios en Vaho: cada campo va en <Field label description error required> de @/components/forms/Field (enlaza etiqueta, ayuda y error con aria-describedby; con error reemplaza la ayuda). Vertical por defecto; horizontal solo interruptores y casillas. Hasta 6-8 campos: una columna (drawer o página narrow 720 px); más con temas distintos: FormSection por tema; pasos dependientes o revisión: Stepper con resumen. Campo condicional: aparece debajo del que lo activa, no deshabilitado. Validación: zod + react-hook-form mode "onTouched" (al salir del campo y al enviar, nunca mientras se escribe la primera vez). Errores que dicen cómo arreglarlo. Pie: Cancelar en outline y el primario al final. En una ventana: FormDrawer de @/components/blocks (as drawer o modal, submitLabel con su verbo, pending, formId con React Hook Form); varias reglas que se guardan juntas: SettingsDrawer con SettingsIndex; elegir dentro de un panel: PickerField. Ajustes: SettingsBlock con SettingsSwitch y SettingsRow, no Field.`;

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "anatomia", title: "Cómo se arma un campo", lead: "Etiqueta arriba, campo y debajo la ayuda o el error, nunca los dos. Enciende y apaga cada parte.", content: <FieldAnatomy /> },
      { id: "orientacion", title: "Orientación y estados", lead: "Vertical por defecto. Horizontal solo para interruptores y casillas, donde la etiqueta es corta y el control pequeño.", content: <OrientationDemo /> },
      { id: "agrupar", title: "Agrupar campos", lead: "Lo que responde a la misma pregunta va junto bajo un título: FormSection para el bloque, RadioGroup para opciones excluyentes.", content: <GroupDemo /> },
      { id: "validar", title: "Validación", lead: "Zod es el contrato, react-hook-form lo aplica y Field muestra el error. Se valida al salir del campo y al enviar.", content: <ValidationDemo /> },
    ],
  },
  {
    id: "largos",
    label: "Formularios largos",
    sections: [
      { id: "estructura", title: "Qué estructura elegir", lead: "Según el tamaño y las dependencias. Elige la situación para ver el molde.", content: <LongFormsDecision /> },
      { id: "por-pasos", title: "Por pasos, con resumen", lead: "Un paso por pantalla y un resumen antes de enviar. Se vuelve atrás tocando un paso ya hecho.", content: <StepperDemo /> },
      { id: "dependientes", title: "Campos que aparecen", lead: "Un campo que solo aplica si se eligió algo aparece debajo de lo que lo activa; no se deshabilita.", content: <ConditionalDemo /> },
    ],
  },
  {
    id: "ajustes",
    label: "Ajustes",
    sections: [
      { id: "filas", title: "Un formulario de ajustes", lead: "Cuando solo se enciende, se apaga o se elige: la etiqueta a la izquierda y el control a la derecha. Lo que depende de un interruptor aparece debajo.", content: <SettingsDemo /> },
      { id: "codigo-ajustes", title: "Cómo se arma", content: <CodeBlock code={SETTINGS_CODE} language="tsx" /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <FormRules /> }],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "codigo-campo", title: "Un campo", content: <CodeBlock code={FIELD_CODE} language="tsx" /> },
      { id: "codigo-formulario", title: "Un formulario con validación", content: <CodeBlock code={FORM_CODE} language="tsx" /> },
      { id: "codigo-ventana", title: "En un cajón o un modal", lead: "El bloque pone el pie, el envío con Enter y el bloqueo mientras guarda.", content: <CodeBlock code={WINDOW_CODE} language="tsx" /> },
      { id: "codigo-pasos", title: "Por pasos", content: <CodeBlock code={STEPPER_CODE} language="tsx" /> },
    ],
  },
];

/**
 * Cómo se arma un campo, cuándo avisar de un error y cómo organizar
 * formularios largos.
 */
export function FormulariosPage() {
  return (
    <DosDocLayout
      title="Formularios"
      lead="Cómo se arma un campo, cuándo avisar de un error y cómo organizar formularios largos."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>Field · FormSection · FormDrawer</DosChip>
          <DosChip>Patrón</DosChip>
        </>
      }
      actions={
        <>
          <CopyAction text='import { Field } from "@/components/forms/Field"' label="Copiar import" />
          <CopyAction text={AI_BRIEF} label="Copiar para IA" variant="ghost" />
        </>
      }
      groups={GROUPS}
    />
  );
}
