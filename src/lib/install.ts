import { useSyncExternalStore } from 'react';

// Captura el aviso de instalación del navegador (Chrome, Edge, Android)
// para mostrar nuestro propio botón "Instalar app".
type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

let deferred: PromptEvent | null = null;
let installed =
  typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as PromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    emit();
  });
}

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
export const IS_IOS = /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && 'ontouchend' in document);

let snap = { canPrompt: false, installed };
function getSnap() {
  if (snap.canPrompt !== !!deferred || snap.installed !== installed) snap = { canPrompt: !!deferred, installed };
  return snap;
}

export function useInstall() {
  const s = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), getSnap, getSnap);
  return {
    ...s,
    /** true si se abrió el aviso del navegador; false si hay que mostrar instrucciones. */
    async install(): Promise<boolean> {
      if (!deferred) return false;
      const ev = deferred;
      await ev.prompt();
      const { outcome } = await ev.userChoice;
      deferred = null;
      if (outcome === 'accepted') installed = true;
      emit();
      return true;
    },
  };
}
