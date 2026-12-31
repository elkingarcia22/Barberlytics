import * as React from "react";
import { deviceInfo } from "@/features/auth/device";
import { pushApi } from "./accountApi";

/**
 * Los avisos de la campana en el sistema operativo, con sonido, mientras la app esté abierta en alguna pestaña. Se
 * encienden por persona y por navegador. Con la app cerrada hace falta un servicio de envío (Firebase), que se conecta
 * con el servidor real: el registro del equipo ya queda hecho para ese día.
 */

const KEY = "thema.push.";
const listeners = new Set<() => void>();
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
const notify = () => listeners.forEach((listener) => listener());

export type NoticeSupport = "ready" | "blocked" | "unsupported";

export function noticeSupport(): NoticeSupport {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return window.Notification.permission === "denied" ? "blocked" : "ready";
}

function wants(userId: string): boolean {
  try {
    return window.localStorage.getItem(KEY + userId) === "1";
  } catch {
    return false;
  }
}

const isOn = (userId: string): boolean => userId !== "" && noticeSupport() === "ready" && window.Notification.permission === "granted" && wants(userId);

/** Si esta persona los tiene encendidos aquí. */
export function useBrowserNotices(userId: string): boolean {
  const read = () => isOn(userId);
  return React.useSyncExternalStore(subscribe, read, read);
}

/** Pide permiso y registra el equipo; `false` si la persona o el navegador dicen que no. */
export async function turnOnNotices(userId: string): Promise<boolean> {
  if (noticeSupport() !== "ready") return false;
  if ((await window.Notification.requestPermission()) !== "granted") {
    notify();
    return false;
  }
  const device = deviceInfo();
  if (!device) return false;
  await pushApi.register(device.id);
  window.localStorage.setItem(KEY + userId, "1");
  notify();
  playNoticeSound();
  return true;
}

export async function turnOffNotices(userId: string): Promise<void> {
  const device = deviceInfo();
  if (device) await pushApi.remove(device.id);
  try {
    window.localStorage.removeItem(KEY + userId);
  } catch {
    // Sin almacenamiento no había nada guardado.
  }
  notify();
}

/** Al salir, este equipo deja de recibir los avisos de la cuenta; al volver a entrar se registra de nuevo. */
export async function releaseDevice(userId: string): Promise<void> {
  const device = deviceInfo();
  if (!device || !isOn(userId)) return;
  try {
    await pushApi.remove(device.id);
  } catch {
    // Salir no espera por esto: el servidor descarta los equipos de sesiones cerradas.
  }
}

let audio: AudioContext | null = null;

/** Dos notas cortas de campana. El navegador solo deja sonar después de que la persona tocó algo en la página. */
export function playNoticeSound(): void {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const context = audio;
    [880, 1318].forEach((frequency, index) => {
      const at = context.currentTime + index * 0.14;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.12, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
      tone.connect(gain).connect(context.destination);
      tone.start(at);
      tone.stop(at + 0.5);
    });
  } catch {
    // Sin audio, el aviso se ve igual.
  }
}

export interface BrowserNotice {
  id: string;
  title: string;
  description?: string;
  unread: boolean;
  onSelect?: () => void;
}

/** Los que no estaban la última vez y siguen sin leer. La primera carga no cuenta: no son nuevos, son los que había. */
export const freshNotices = <T extends Pick<BrowserNotice, "id" | "unread">>(known: ReadonlySet<string> | null, items: readonly T[]): readonly T[] =>
  known ? items.filter((item) => item.unread && !known.has(item.id)) : [];

function show(notice: BrowserNotice): void {
  try {
    const popup = new window.Notification(notice.title, { body: notice.description, tag: notice.id });
    popup.onclick = () => {
      window.focus();
      notice.onSelect?.();
      popup.close();
    };
  } catch {
    // Algunos teléfonos no dejan abrirlos desde la página: queda la campana.
  }
}

/** Suena con cada aviso nuevo y, si no se está mirando la app, lo muestra el sistema. `scope`: sucursal y rol. */
export function useAnnounceNotices(items: readonly BrowserNotice[] | null, options: { userId: string; scope: string; enabled: boolean }): void {
  const { userId, scope, enabled } = options;
  const known = React.useRef<{ scope: string; ids: ReadonlySet<string> } | null>(null);
  React.useEffect(() => {
    if (!enabled) return;
    const device = deviceInfo();
    if (device) void pushApi.register(device.id).catch(() => undefined);
  }, [enabled, userId]);
  React.useEffect(() => {
    if (!items) return;
    const before = known.current?.scope === scope ? known.current.ids : null;
    known.current = { scope, ids: new Set([...(before ?? []), ...items.map((item) => item.id)]) };
    if (!enabled) return;
    const fresh = freshNotices(before, items);
    if (fresh.length === 0) return;
    playNoticeSound();
    if (document.hidden || !document.hasFocus()) fresh.forEach(show);
  }, [items, scope, enabled]);
}
