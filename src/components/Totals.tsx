import { totals } from "../core/stats";
import type { AppState } from "../core/types";

/** "Umumiy natijalar": solved, share of right answers, best run. */
export function TotalsCard({ state }: { state: AppState }) {
  const all = totals(Object.values(state.days));
  return (
    <dl className="totals card">
      <div><dd>{all.answered}</dd><dt>yechilgan misol</dt></div>
      <div><dd>{all.percent}%</dd><dt>to‘g‘ri javob</dt></div>
      <div><dd>{state.run.best}</dd><dt>ketma-ket to‘g‘ri</dt></div>
    </dl>
  );
}
