import * as React from "react";
import { Platform, ScrollView, TextInput, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { IconName } from "@/icons/iconTypes";
import type { TextInputRef } from "~/vaho/forms/Input";
import { haptic } from "~/vaho/haptics/haptics";
import { MovingBorderBeam } from "~/vaho/atmosphere";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * ChatComposer: la caja de escribir, pegada al teclado (ola H). Intro baja de línea y se envía con el
 * botón, uno solo que cambia: hablar con la caja vacía, enviar con texto, detener mientras contesta.
 */
export interface ChatComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: (text: string) => void;
  /** Clipper está contestando: el botón pasa a «Detener». */
  busy?: boolean;
  onStop?: () => void;
  /** Sin esto no hay botón de voz: con la caja vacía, «Enviar» queda apagado. */
  onVoice?: () => void;
  /** Sugerencias para seguir, en una fila que se desliza. */
  suggestions?: readonly string[];
  /** Corrigiendo un mensaje ya enviado. */
  editing?: boolean;
  onCancelEdit?: () => void;
  /** Sin conexión se puede escribir, pero no enviar. */
  offline?: boolean;
  /** Con foco al abrir (y al pasar a corregir). */
  autoFocus?: boolean;
  placeholder?: string;
  /** Lo que hay debajo de la caja (pestañas, zona segura), ya descontado. Lo mide `ChatScreen`; sin él, la zona segura. */
  below?: number;
}

export const MIN_BOTTOM = 12;
const LINE = 22;
const MAX_LINES = 6;
const PADDING_Y = 11;
/** En la web el campo no crece solo: se calcula con las letras que caben por línea a 375. */
const WEB_CHARS_PER_LINE = 28;
const linesOf = (text: string): number => text.split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / WEB_CHARS_PER_LINE)), 0);

type Mode = "voice" | "send" | "stop";
const MODE: Record<Mode, { icon: IconName; label: string; box: string; tone: "inverse" | "default" }> = {
  voice: { icon: "mic", label: "Hablar con Clipper", box: "border border-border bg-surface", tone: "default" },
  send: { icon: "send", label: "Enviar", box: "bg-primary", tone: "inverse" },
  stop: { icon: "stop", label: "Detener", box: "border border-border bg-surface", tone: "default" },
};

export function ChatComposer({ value, onChangeText, onSend, busy = false, onStop, onVoice, suggestions, editing = false, onCancelEdit, offline = false, autoFocus = false, placeholder = "Pregunta a Clipper", below }: ChatComposerProps) {
  const { theme } = useVahoTheme();
  const insets = useSafeAreaInsets();
  const scale = useFontScale();
  const input = React.useRef<TextInputRef>(null);
  const [focused, setFocused] = React.useState(false);
  const text = value.trim();
  const mode: Mode = busy && onStop ? "stop" : text || !onVoice ? "send" : "voice";
  const { icon, label, box, tone } = MODE[mode];
  const disabled = mode === "send" ? !text || offline || busy : mode === "voice" && offline;

  React.useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);

  const press = () => {
    if (mode === "stop") return onStop?.();
    if (mode === "voice") return onVoice?.();
    haptic("tap");
    onSend(text);
  };

  const bottom = below === undefined ? Math.max(insets.bottom, MIN_BOTTOM) : MIN_BOTTOM;
  const line = LINE * scale;
  return (
    <KeyboardStickyView offset={{ closed: 0, opened: below ?? bottom - MIN_BOTTOM }}>
      <View style={{ paddingBottom: bottom }} className="gap-2 bg-background pt-2">
        {suggestions?.length && !editing ? (
          <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-page" accessibilityLabel="Sugerencias para seguir">
            {suggestions.map((suggestion) => (
              <Button key={suggestion} size="sm" variant="outline" className="rounded-full" disabled={offline || busy} onPress={() => onSend(suggestion)}>
                {suggestion}
              </Button>
            ))}
          </ScrollView>
        ) : null}
        <View className="w-full max-w-[720px] gap-2 self-center px-page">
          {offline ? (
            <Text size="sm" tone="muted" accessibilityLiveRegion="polite">
              Sin conexión. Lo que escribas se queda aquí.
            </Text>
          ) : null}
          {editing ? (
            <View className="flex-row items-center justify-between gap-3">
              <Text size="sm" tone="secondary" className="shrink">
                Corrige tu mensaje. Clipper responde de nuevo desde ahí.
              </Text>
              <Button size="sm" variant="ghost" onPress={onCancelEdit}>
                Cancelar
              </Button>
            </View>
          ) : null}
          <View className="flex-row items-end gap-2">
            <View className="flex-1">
              <View className={cn("rounded-[22px] border bg-surface px-4", focused ? "border-ring" : "border-input")}>
                <TextInput
                  ref={input}
                  multiline
                  numberOfLines={Platform.OS === "web" ? Math.min(MAX_LINES, linesOf(value)) : undefined}
                  value={value}
                  onChangeText={onChangeText}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  autoFocus={autoFocus}
                  submitBehavior="newline"
                  returnKeyType="default"
                  placeholder={placeholder}
                  placeholderTextColor={theme.colors.textMuted}
                  selectionColor={theme.colors.primary}
                  cursorColor={theme.colors.primary}
                  accessibilityLabel="Pregunta a Clipper"
                  style={{ minHeight: 42, maxHeight: line * MAX_LINES + PADDING_Y * 2, paddingTop: PADDING_Y - 1, paddingBottom: PADDING_Y - 1, outlineWidth: 0, textAlignVertical: "center" }}
                  className="font-body text-[17px] leading-[22px] text-text-primary"
                />
              </View>
              {/* El borde de IA: corre mientras Clipper piensa. Al escribir manda el del foco. */}
              {busy || !focused ? <MovingBorderBeam radius={22} active={busy} /> : null}
            </View>
            <VahoPressable
              // La `key` lo vuelve a pintar en la web cuando cambia de color.
              key={mode}
              role="button"
              accessibilityLabel={label}
              disabled={disabled}
              onPress={press}
              className={cn("size-11 items-center justify-center rounded-full", box)}
              pressedClassName="active:opacity-80"
            >
              <ThemaIcon name={icon} size="sm" tone={tone} />
            </VahoPressable>
          </View>
        </View>
      </View>
    </KeyboardStickyView>
  );
}
