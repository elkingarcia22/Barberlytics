import * as React from "react";
import { AccessibilityInfo } from "react-native";

/**
 * El orden de foco de un formulario (ola C). Cada campo de texto se apunta al montarse; la tecla de
 * retorno dice «Siguiente» y pasa al que viene, y en el último dice lo que haga el envío. Al enviar
 * con errores, el foco va al primero y el lector anuncia cuántos hay.
 */
export interface FocusableField {
  focus: () => void;
  /** El error de ese momento: se lee al enviar, no al montar. */
  getError: () => string | undefined;
  label: string | undefined;
}

export type EnterKeyHint = "next" | "done" | "send" | "go" | "search" | "enter" | "previous";

interface FormFocusContextValue {
  register: (field: FocusableField) => { order: number; unregister: () => void };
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
}

export function FormFocusScope({ children, onSubmit, submitKeyHint = "done" }: FormFocusScopeProps) {
  const fields = React.useRef(new Map<number, FocusableField>());
  const counter = React.useRef(0);
  const onSubmitRef = React.useRef(onSubmit);
  onSubmitRef.current = onSubmit;

  const value = React.useMemo<FormFocusContextValue>(() => {
    const ordered = () => [...fields.current.entries()].sort((a, b) => a[0] - b[0]);
    return {
      register(field) {
        const order = counter.current++;
        fields.current.set(order, field);
        return { order, unregister: () => fields.current.delete(order) };
      },
      focusNext(order) {
        const next = ordered().find(([o]) => o > order);
        if (!next) return false;
        next[1].focus();
        return true;
      },
      isLast(order) {
        return !ordered().some(([o]) => o > order);
      },
      submitKeyHint,
      submit: () => onSubmitRef.current?.(),
    };
  }, [submitKeyHint]);

  return (
    <FormFocusContext.Provider value={value}>
      <FieldRegistryProvider>{children}</FieldRegistryProvider>
    </FormFocusContext.Provider>
  );
}

/** Para `Input` y `Textarea`: se apunta en el orden y da la tecla de retorno y qué hace. */
export function useFormFocus(field: FocusableField, enabled = true) {
  const scope = React.useContext(FormFocusContext);
  const [order, setOrder] = React.useState<number | null>(null);
  const latest = React.useRef(field);
  latest.current = field;

  React.useEffect(() => {
    if (!scope || !enabled) return;
    const handle = scope.register({
      focus: () => latest.current.focus(),
      getError: () => latest.current.getError(),
      get label() {
        return latest.current.label;
      },
    });
    setOrder(handle.order);
    return handle.unregister;
  }, [scope, enabled]);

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
    AccessibilityInfo.announceForAccessibility(`${count}. ${first.label ?? ""}: ${first.getError()}`.trim());
    return true;
  }, [scope, registry]);
}

/** Todos los campos del formulario, también los que no son de texto (un Select, un Switch). */
interface FieldRegistry {
  add: (field: FocusableField) => () => void;
  list: () => FocusableField[];
}
const FieldRegistryContext = React.createContext<FieldRegistry | null>(null);

function FieldRegistryProvider({ children }: { children: React.ReactNode }) {
  const items = React.useRef<FocusableField[]>([]);
  const value = React.useMemo<FieldRegistry>(
    () => ({
      add(field) {
        items.current = [...items.current, field];
        return () => {
          items.current = items.current.filter((f) => f !== field);
        };
      },
      list: () => items.current,
    }),
    [],
  );
  return <FieldRegistryContext.Provider value={value}>{children}</FieldRegistryContext.Provider>;
}

export function useFieldRegistry(): FieldRegistry | null {
  return React.useContext(FieldRegistryContext);
}
