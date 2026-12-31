import * as React from "react";

import { useLatest } from "~/vaho/useLatest";
import { announceNext, type HostView } from "./focusForReader";

/**
 * El orden de foco de un formulario (ola C). Cada campo de texto se apunta al montarse; la tecla de
 * retorno dice «Siguiente» y pasa al que viene, y en el último dice lo que haga el envío. Al enviar
 * con errores, el foco va al primero y el lector anuncia cuántos hay.
 */
export interface FocusableField {
  focus: () => void;
  /** El error de ese momento: se lee al enviar, no al montar. */
  getError: () => string | undefined;
  getView: () => HostView | null;
  label: string | undefined;
}

export type EnterKeyHint = "next" | "done" | "send" | "go" | "search" | "enter" | "previous";

interface FormFocusContextValue {
  register: (focus: () => void) => { order: number; unregister: () => void };
  focusNext: (order: number) => boolean;
  isLast: (order: number) => boolean;
  submitKeyHint: EnterKeyHint;
  submit: () => void;
}

const FormFocusContext = React.createContext<FormFocusContextValue | null>(null);

export interface FormFocusScopeProps {
  children: React.ReactNode;
  /** Lo que pasa al pulsar el retorno del último campo. Sin él, el teclado solo se cierra. */
  onSubmit?: () => void;
  /** El retorno del último campo: «done» por defecto; «send» o «go» si envía. */
  submitKeyHint?: EnterKeyHint;
  /** Trae a la vista un campo que no es de texto. Los de texto suben solos con el teclado. */
  onReveal?: (field: HostView) => void;
}

export function FormFocusScope({ children, onSubmit, submitKeyHint = "done", onReveal }: FormFocusScopeProps) {
  const fields = React.useRef(new Map<number, () => void>());
  const counter = React.useRef(0);
  const onSubmitRef = useLatest(onSubmit);

  const value = React.useMemo<FormFocusContextValue>(() => {
    const ordered = () => [...fields.current.entries()].sort((a, b) => a[0] - b[0]);
    return {
      register(focus) {
        const order = counter.current++;
        fields.current.set(order, focus);
        return { order, unregister: () => fields.current.delete(order) };
      },
      focusNext(order) {
        const next = ordered().find(([o]) => o > order);
        if (!next) return false;
        next[1]();
        return true;
      },
      isLast(order) {
        return !ordered().some(([o]) => o > order);
      },
      submitKeyHint,
      submit: () => onSubmitRef.current?.(),
    };
  }, [submitKeyHint, onSubmitRef]);

  return (
    <FormFocusContext.Provider value={value}>
      <FieldRegistryProvider onReveal={onReveal}>{children}</FieldRegistryProvider>
    </FormFocusContext.Provider>
  );
}

/** Para `Input` y `Textarea`: se apunta en el orden y da la tecla de retorno y qué hace. */
export function useFormFocus(focus: () => void, enabled = true) {
  const scope = React.useContext(FormFocusContext);
  const [order, setOrder] = React.useState<number | null>(null);
  const latestRef = useLatest(focus);

  React.useEffect(() => {
    if (!scope || !enabled) return;
    const handle = scope.register(() => latestRef.current());
    setOrder(handle.order);
    return handle.unregister;
  }, [scope, enabled, latestRef]);

  if (!scope || order === null) return { enterKeyHint: undefined, onSubmitEditing: undefined, blurOnSubmit: undefined };
  const last = scope.isLast(order);
  return {
    enterKeyHint: last ? scope.submitKeyHint : ("next" as const),
    // Con «Siguiente» el teclado no baja y vuelve a subir entre campos.
    blurOnSubmit: last,
    onSubmitEditing: () => {
      if (!scope.focusNext(order)) scope.submit();
    },
  };
}

/**
 * Al enviar: si hay errores, el foco al primero y un solo anuncio con cuántos son. Devuelve si había.
 * Se usa dentro del scope: `const check = useFocusFirstError(); if (check()) return;`.
 */
export function useFocusFirstError(): () => boolean {
  const scope = React.useContext(FormFocusContext);
  const registry = React.useContext(FieldRegistryContext);
  return React.useCallback(() => {
    if (!scope || !registry) return false;
    const withError = registry.list().filter((f) => f.getError());
    if (withError.length === 0) return false;
    const first = withError[0];
    first.focus();
    const count = withError.length === 1 ? "Falta corregir un campo" : `Faltan corregir ${withError.length} campos`;
    announceNext(`${count}. ${first.label ?? ""}: ${first.getError()}`.trim());
    return true;
  }, [scope, registry]);
}

/** Todos los campos del formulario, también los que no son de texto (un Select, un Switch). */
interface FieldRegistry {
  add: (field: FocusableField) => () => void;
  /** En el orden de la pantalla: uno que aparece después puede ir antes. */
  list: () => FocusableField[];
  reveal: (field: HostView) => void;
}
const FieldRegistryContext = React.createContext<FieldRegistry | null>(null);

/** Con cuál empieza la pantalla. Sin saber dónde está alguno, se queda el orden en que se montaron. */
function byPosition(a: FocusableField, b: FocusableField): number {
  const [first, second] = [a.getView(), b.getView()];
  if (!first?.compareDocumentPosition || !second?.compareDocumentPosition) return 0;
  return first.compareDocumentPosition(second) & DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
const DOCUMENT_POSITION_FOLLOWING = 4;

function FieldRegistryProvider({ children, onReveal }: Pick<FormFocusScopeProps, "children" | "onReveal">) {
  const onRevealRef = useLatest(onReveal);
  const items = React.useRef<FocusableField[]>([]);
  const value = React.useMemo<FieldRegistry>(
    () => ({
      add(field) {
        items.current = [...items.current, field];
        return () => {
          items.current = items.current.filter((f) => f !== field);
        };
      },
      list: () => [...items.current].sort(byPosition),
      reveal: (field) => onRevealRef.current?.(field),
    }),
    [onRevealRef],
  );
  return <FieldRegistryContext.Provider value={value}>{children}</FieldRegistryContext.Provider>;
}

export function useFieldRegistry(): FieldRegistry | null {
  return React.useContext(FieldRegistryContext);
}
