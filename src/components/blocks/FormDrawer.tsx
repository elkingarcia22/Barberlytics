import * as React from "react"
import { DrawerShell, type DrawerShellProps } from "@/components/overlays/DrawerShell"
import { ModalShell, type ModalShellProps } from "@/components/overlays/ModalShell"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/feedback/Spinner"
import { useT } from "@/i18n"

interface FormDrawerBase {
  open: boolean
  /** Cancelar, la X, Escape o un toque fuera. Aquí se limpia lo escrito. */
  onClose: () => void
  title: string
  description?: string
  /** Lo que hace el botón principal, con su verbo: «Guardar nota», no «Aceptar». */
  submitLabel: string
  submitIcon?: React.ReactNode
  /** `danger`: no se puede deshacer, o quita algo. El botón principal va en rojo y Enter en un campo no envía. */
  tone?: "danger"
  /** Falta algo: el botón principal no se puede tocar. */
  disabled?: boolean
  /** Se está enviando: el principal muestra el giro y ninguno de los dos responde. */
  pending?: boolean
  /** Enviar. Con `formId`, lo hace el formulario de dentro. */
  onSubmit?: () => void
  /** El `id` de un `<form>` que ya está dentro (React Hook Form). Sin él, el bloque pone el suyo. */
  formId?: string
  cancelLabel?: string
  /** `data-testid` del cuerpo; el botón principal lleva el suyo en `submitTestId`. */
  testId?: string
  submitTestId?: string
  children: React.ReactNode
}

export type FormDrawerProps = FormDrawerBase &
  (
    | { /** Un cajón: varios campos o algo que consultar atrás. */ as?: "drawer"; size?: DrawerShellProps["size"] }
    | { /** Un modal: una o dos preguntas. */ as: "modal"; size?: Exclude<ModalShellProps["size"], "full"> }
  )

/**
 * FORM DRAWER
 *
 * Una tarea corta: unos campos, cancelar y un botón que dice lo que hace. Cajón o modal con la misma
 * interfaz. Pone el formulario —Enter envía—, bloquea el pie mientras se guarda y no deja cerrar a la
 * mitad. Guardar, validar y avisar son de quien lo usa.
 */
export function FormDrawer(props: FormDrawerProps) {
  const { open, onClose, title, description, submitLabel, submitIcon, tone, disabled = false, pending = false, onSubmit, formId, cancelLabel, testId, submitTestId, children } = props
  const t = useT()
  const ownId = React.useId()
  const id = formId ?? ownId
  const submitRef = React.useRef<HTMLButtonElement>(null)

  const onOpenChange = (next: boolean) => {
    if (!next && !pending) onClose()
  }
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Un drawer dentro de otro formulario: el portal no separa los eventos de React.
    event.stopPropagation()
    const { submitter } = event.nativeEvent as SubmitEvent
    // Un botón de dentro sin `type="button"` no envía: solo el del pie, o Enter.
    if (submitter && submitter !== submitRef.current) return
    if (!disabled && !pending) onSubmit?.()
  }

  // Lo que no se deshace se confirma con el botón, no con un Enter al terminar de escribir.
  const onKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    if (tone === "danger" && event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault()
  }

  const actions = (
    <>
      <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
        {cancelLabel ?? t("common.cancel")}
      </Button>
      <Button ref={submitRef} type="submit" variant={tone === "danger" ? "destructive" : "default"} form={id} disabled={disabled || pending} data-testid={submitTestId}>
        {pending ? <Spinner /> : submitIcon}
        {submitLabel}
      </Button>
    </>
  )
  const body = formId ? (
    <div data-testid={testId}>{children}</div>
  ) : (
    <form id={id} onSubmit={submit} onKeyDown={onKeyDown} noValidate className="flex flex-col gap-5" data-testid={testId}>
      {children}
    </form>
  )
  const shell = { open, onOpenChange, title, description, actions }
  if (props.as === "modal")
    return (
      <ModalShell {...shell} size={props.size ?? "md"}>
        {body}
      </ModalShell>
    )
  return (
    <DrawerShell {...shell} size={props.size ?? "md"}>
      {body}
    </DrawerShell>
  )
}
