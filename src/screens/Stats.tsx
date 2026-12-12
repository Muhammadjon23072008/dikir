import { Icon } from "../components/Icon";
import { TotalsCard } from "../components/Totals";
import { ProgressBar } from "../components/ui";
import { dayKey, weekDays, WEEKDAY_SHORT } from "../core/dates";
import { currentStreak } from "../core/streak";
import { masteredInGrade } from "../core/stats";
import type { AppState, Profile } from "../core/types";
import { LESSONS } from "../data/curriculum";

export function Stats({ state, profile }: { state: AppState; profile: Profile }) {
  const now = new Date();
  const today = dayKey(now);
  const mastered = masteredInGrade(state, profile.grade);
  return (
    <main className="page page--tab">
      <h1 className="page__title">Natijalaringiz</h1>
      <section className="block">
        <header className="block__head"><h2>Umumiy natijalar</h2></header>
        <TotalsCard state={state} />
      </section>
      <section className="block">
        <header className="block__head"><h2>Shu hafta</h2><span className="muted">{currentStreak(state.streak, now)} kun ketma-ket</span></header>
        <ol className="week card">
          {weekDays(now).map((key, i) => {
            const day = state.days[key];
            return (
              <li key={key} className={`${day?.sessions ? "is-lit" : ""} ${key === today ? "is-today" : ""}`}>
                <span>{WEEKDAY_SHORT[i]}</span><Icon name="flame" size={30} /><b>{day?.answered ?? 0}</b>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="block">
        <header className="block__head"><h2>Rekordlar</h2></header>
        <ul className="card records">
          <li><Icon name="flame" /><span>Eng uzun olov</span><b>{state.streak.best} kun</b></li>
          <li><Icon name="bolt" /><span>Challenge rekordi</span><b>{state.challengeBest[profile.grade] ?? 0}</b></li>
        </ul>
      </section>
      <section className="block">
        <header className="block__head"><h2>{profile.grade}-sinf ko‘nikmalari</h2><span className="muted">{mastered.done}/{mastered.all}</span></header>
        <div className="card stack">
          <ProgressBar value={mastered.done} max={mastered.all} label="O‘rganilgan ko‘nikmalar" tone="green" />
          <ul className="crown-list">
            {LESSONS[profile.grade].map((lesson) => (
              <li key={lesson.id} className={state.crowns[lesson.id] ? "is-won" : ""}><Icon name="crown" size={22} />{lesson.title}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
