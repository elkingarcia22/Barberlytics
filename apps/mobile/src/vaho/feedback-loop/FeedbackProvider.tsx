import AsyncStorage from "@react-native-async-storage/async-storage";
import type * as ScreenCapture from "expo-screen-capture";
import { router } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

import type { FeedbackSectionOption } from "@/components/feedback-loop/feedbackText";
import { tolerant } from "~/vaho/device/tolerant";
import { toast } from "~/vaho/feedback/toast";

import { captureScreen } from "./captureScreen";
import { putFeedback, type FeedbackOutcome, type FeedbackValues } from "./feedbackStore";

/**
 * Las puertas para contar algo (ola I): sustituyen al botón flotante de la web. `useFeedbackEntry()` abre
 * la hoja desde una fila de «Más», desde la campaña o tras una captura de pantalla del teléfono.
 */
export interface FeedbackEntryOptions {
  context?: string;
  sections?: readonly FeedbackSectionOption[];
  /** Adjunta una foto de la pantalla. Apágala si la pantalla no dice nada (la lista de «Más»). */
  capture?: boolean;
  /** Se llama cuando el comentario salió o quedó en espera. */
  onSent?: () => void;
}

type OpenFeedback = (options?: FeedbackEntryOptions) => Promise<void>;

const FeedbackContext = React.createContext<OpenFeedback | null>(null);
const loadCapture = tolerant<typeof ScreenCapture>(() => require("expo-screen-capture"));

export interface FeedbackProviderProps {
  sections: readonly FeedbackSectionOption[];
  onSubmit: (values: FeedbackValues, context: string | undefined) => Promise<FeedbackOutcome | void>;
  /** Cómo se llama la pantalla de ahora: «Agenda». */
  context?: string;
  /** Falso mientras no haya a dónde enviarlo: el comentario se guarda en el teléfono y se dice así. */
  canSend?: boolean;
  /** Tras una captura del teléfono, ofrece contar algo: una vez al día como máximo. */
  offerOnScreenshot?: boolean;
  children: React.ReactNode;
}

const SCREENSHOT_KEY = "vaho.comentarios.captura";
const today = () => new Date().toDateString();

export function FeedbackProvider({ sections, onSubmit, context, canSend = true, offerOnScreenshot = true, children }: FeedbackProviderProps) {
  // Lo último en una referencia: `open` no cambia y quien la use no se repinta al cambiar de pantalla.
  const latest = React.useRef({ sections, onSubmit, context, canSend });
  React.useEffect(() => {
    latest.current = { sections, onSubmit, context, canSend };
  }, [sections, onSubmit, context, canSend]);

  const open = React.useCallback<OpenFeedback>(async (options = {}) => {
    const now = latest.current;
    const where = options.context ?? now.context;
    const capture = options.capture === false ? null : await captureScreen(where);
    const id = putFeedback({
      sections: options.sections ?? now.sections,
      context: where,
      capture,
      canSend: now.canSend,
      onSubmit: async (values) => {
        const outcome = await latest.current.onSubmit(values, where);
        options.onSent?.();
        return outcome;
      },
    });
    router.push({ pathname: "/comentario/[id]", params: { id } });
  }, []);

  React.useEffect(() => {
    const module = offerOnScreenshot && Platform.OS !== "web" ? loadCapture() : null;
    if (!module) return;
    const offer = async () => {
      if ((await AsyncStorage.getItem(SCREENSHOT_KEY)) === today()) return;
      await AsyncStorage.setItem(SCREENSHOT_KEY, today());
      toast("¿Quieres contarnos algo de esta pantalla?", { action: { label: "Contar", onClick: () => void open() } });
    };
    const subscription = module.addScreenshotListener(() => void offer().catch(() => undefined));
    return () => subscription.remove();
  }, [offerOnScreenshot, open]);

  return <FeedbackContext.Provider value={open}>{children}</FeedbackContext.Provider>;
}

export function useFeedbackEntry(): OpenFeedback {
  const open = React.useContext(FeedbackContext);
  if (!open) throw new Error("useFeedbackEntry va dentro de <FeedbackProvider>");
  return open;
}
