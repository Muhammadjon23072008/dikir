import type { WeeklyProgress } from "../core/weekly";
import { Icon } from "./Icon";
import { ProgressBar } from "./ui";

export function WeeklyGoal({ goal, boxed, children }: { goal: WeeklyProgress; boxed?: boolean; children?: React.ReactNode }) {
  return (
    <li className={`goal ${goal.done ? "goal--done" : ""} ${boxed ? "card" : ""}`}>
      <div className="goal__head">
        <b>{goal.title}</b>
        {goal.done ? <span className="goal__check"><Icon name="check" size={18} /></span> : <span className="goal__count">{goal.value}/{goal.target}</span>}
      </div>
      <ProgressBar value={goal.value} max={goal.target} label={goal.title} tone={goal.done ? "green" : "teal"} />
      {children}
    </li>
  );
}
