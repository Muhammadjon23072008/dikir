import { currentStreak, practisedToday } from "../core/streak";
import type { AppState } from "../core/types";
import { Icon } from "./Icon";

/** Points, crowns and the day streak. */
export function StatPills({ state, now }: { state: AppState; now: Date }) {
  const streak = currentStreak(state.streak, now);
  const lit = practisedToday(state.streak, now);
  return (
    <ul className="pills">
      <li className="pill pill--points"><Icon name="trophy" /><b>{state.points}</b><span className="sr-only">ochko</span></li>
      <li className="pill pill--crowns"><Icon name="crown" /><b>{Object.keys(state.crowns).length}</b><span className="sr-only">toj</span></li>
      <li className={`pill pill--streak ${lit ? "" : "pill--unlit"}`}><Icon name="flame" /><b>{streak} kun</b></li>
    </ul>
  );
}
