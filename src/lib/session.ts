import { useMemo, useSyncExternalStore } from "react";

import { parseSession, type Session } from "@/lib/auth";

const STORAGE_KEY = "gokula-session";
const CHANGE_EVENT = "gokula-session-change";

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function saveSession(session: Session) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage blocked (private mode): the sign-in lasts only until the page reloads.
  }
  notify();
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored, so nothing to clear.
  }
  notify();
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * The signed-in person. `ready` is false while the page is rendering on the server or still
 * hydrating, because the stored sign-in can only be read in the browser.
 */
export function useSession(): { ready: boolean; session: Session | null } {
  const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
  const session = useMemo(() => parseSession(raw), [raw]);
  return { ready: raw !== undefined, session };
}
