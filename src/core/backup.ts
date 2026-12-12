import { initialState } from "./state";
import type { AppState } from "./types";

const PREFIX = "DIKIR1:";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Checks the shape of data that came from storage or from a pasted backup. */
export function parseState(value: unknown): AppState | null {
  if (!isRecord(value) || value.version !== 1) return null;
  // Defaults underneath, so fields added in later releases exist in old saves.
  const state = { ...initialState(), ...value } as AppState;
  const { profile } = state;
  const profileOk = profile === null ||
    (isRecord(profile) && typeof profile.name === "string" && [1, 2, 3, 4].includes(profile.grade));
  const sound = profileOk && Number.isFinite(state.points) &&
    [state.crowns, state.skills, state.days, state.streak, state.run, state.challengeBest, state.weekly].every(isRecord) &&
    Array.isArray(state.weekly.claimed) && Array.isArray(state.mistakes) && Array.isArray(state.notices);
  return sound ? state : null;
}

/** All progress as one line of plain letters that survives any messenger. The PIN stays on the phone. */
export function exportBackup(state: AppState): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...state, pin: null }));
  return PREFIX + btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

export function importBackup(text: string): AppState | null {
  const code = text.replace(/\s/g, "");
  if (!code.startsWith(PREFIX)) return null;
  try {
    const bytes = Uint8Array.from(atob(code.slice(PREFIX.length)), (char) => char.charCodeAt(0));
    const state = parseState(JSON.parse(new TextDecoder().decode(bytes)));
    return state?.profile ? state : null;
  } catch {
    return null;
  }
}
