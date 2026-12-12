import { useSyncExternalStore } from "react";
import { parseState } from "./backup";
import { initialState } from "./state";
import type { AppState } from "./types";

const STORAGE_KEY = "dikir:v1";

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw && parseState(JSON.parse(raw));
    if (saved) return saved;
  } catch {
    // Broken or blocked storage: start fresh instead of showing a blank screen.
  }
  return initialState();
}

let state = load();
const listeners = new Set<() => void>();
const notifyAll = () => listeners.forEach((notify) => notify());

// The app may be open twice (Safari tabs): take over what the other one saved instead of overwriting it.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  state = load();
  notifyAll();
});

export const getState = (): AppState => state;

export function setState(next: AppState): void {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the app keeps working until it is closed.
  }
  notifyAll();
}

export const update = (change: (current: AppState) => AppState): void => setState(change(state));

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useAppState = (): AppState => useSyncExternalStore(subscribe, getState);
