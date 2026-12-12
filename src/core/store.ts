import { useSyncExternalStore } from "react";
import { initialState } from "./state";
import type { AppState } from "./types";

const STORAGE_KEY = "dikir:v1";

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as AppState;
      // Defaults underneath, so fields added in later releases exist in old saves.
      if (saved.version === 1) return { ...initialState(), ...saved };
    }
  } catch {
    // Broken or blocked storage: start fresh instead of showing a blank screen.
  }
  return initialState();
}

let state = load();
const listeners = new Set<() => void>();

export const getState = (): AppState => state;

export function setState(next: AppState): void {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the app keeps working until it is closed.
  }
  listeners.forEach((notify) => notify());
}

export const update = (change: (current: AppState) => AppState): void => setState(change(state));

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useAppState = (): AppState => useSyncExternalStore(subscribe, getState);
