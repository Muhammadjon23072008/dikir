import { useState } from "react";
import { ParentGate } from "./ParentGate";
import { BackupSection } from "../components/BackupSection";
import { Button, ProgressBar, Sheet, TopBar } from "../components/ui";
import { addDays, dayKey } from "../core/dates";
import type { Navigate } from "../core/navigation";
import { masteredCount } from "../core/progress";
import { initialState } from "../core/state";
import { totals, weakSpots } from "../core/stats";
import { update } from "../core/store";
import type { AppState, Profile } from "../core/types";
import { LESSONS, skillName } from "../data/curriculum";

const shortDate = (date: Date) => `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;

export function Parent({ state, profile, go }: { state: AppState; profile: Profile; go: Navigate }) {
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const back = () => go({ name: "profile" });
  if (!open) return <ParentGate pin={state.pin} onOpen={() => setOpen(true)} onBack={back} />;

  const now = new Date();
  const lastWeek = Array.from({ length: 7 }, (_, i) => addDays(now, -i));
  const periods = [
    ["Bugun", totals([state.days[dayKey(now)]])],
    ["7 kun", totals(lastWeek.map((date) => state.days[dayKey(date)]))],
    ["Jami", totals(Object.values(state.days))],
  ] as const;
  const weak = weakSpots(state, 5);

  const reset = () => {
    update((s) => ({ ...initialState(), profile: s.profile, pin: s.pin, sound: s.sound }));
    setConfirmReset(false);
  };

  return (
    <main className="page">
      <TopBar title={`${profile.name}: hisobot`} onBack={back} />
      <section className="block">
        <table className="report card">
          <thead><tr><th scope="col">Davr</th><th scope="col">Yechdi</th><th scope="col">To‘g‘ri</th><th scope="col">Vaqt</th></tr></thead>
          <tbody>{periods.map(([label, t]) => (
            <tr key={label}><th scope="row">{label}</th><td>{t.answered}</td><td>{t.answered ? `${t.percent}%` : "—"}</td><td>{t.minutes} daq.</td></tr>
          ))}</tbody>
        </table>
      </section>

      <section className="block">
        <header className="block__head"><h2>Qayerda ko‘p xato qiladi</h2></header>
        <div className="card">
          {weak.length === 0 && <p className="muted">Hozircha xatolar yo‘q.</p>}
          <ul className="stack">{weak.map((spot) => (
            <li key={spot.id} className="spot">
              <p><span>{spot.name}</span><span className="spot__count">{spot.answered} tadan {spot.wrong} xato</span></p>
              <ProgressBar value={spot.wrong} max={spot.answered} label={spot.name} tone="coral" />
            </li>
          ))}</ul>
        </div>
      </section>

      <section className="block">
        <header className="block__head"><h2>Oxirgi 7 kun</h2></header>
        <table className="report card">
          <thead><tr><th scope="col">Sana</th><th scope="col">Yechdi</th><th scope="col">To‘g‘ri</th><th scope="col">Vaqt</th></tr></thead>
          <tbody>{lastWeek.map((date) => {
            const t = totals([state.days[dayKey(date)]]);
            return <tr key={dayKey(date)} className={t.answered ? "" : "muted"}><th scope="row">{shortDate(date)}</th><td>{t.answered}</td><td>{t.answered ? `${t.percent}%` : "—"}</td><td>{t.minutes} daq.</td></tr>;
          })}</tbody>
        </table>
      </section>

      <section className="block">
        <header className="block__head"><h2>Mavzular, {profile.grade}-sinf</h2></header>
        <ul className="card lines">{LESSONS[profile.grade].map((lesson) => (
          <li key={lesson.id}><span>{lesson.title}</span><b>{masteredCount(state, lesson)}/{lesson.skills.length}</b></li>
        ))}</ul>
      </section>

      <section className="block">
        <header className="block__head"><h2>Oxirgi xatolar</h2></header>
        <ul className="card lines lines--mistakes">
          {state.mistakes.length === 0 && <li className="muted">Hozircha xatolar yo‘q.</li>}
          {state.mistakes.slice(0, 15).map((mistake, i) => (
            <li key={`${mistake.at}-${i}`}>
              <small>{shortDate(new Date(mistake.at))} | {skillName(mistake.skillId)}</small>
              <p>{mistake.question}</p>
              <p>Javobi: <s>{mistake.given}</s>, to‘g‘risi: <b>{mistake.correct}</b></p>
            </li>
          ))}
        </ul>
      </section>

      <BackupSection />

      <section className="block stack">
        <Button tone="plain" onClick={() => { update((s) => ({ ...s, pin: null })); setOpen(false); }}>PIN kodni almashtirish</Button>
        <Button tone="danger" onClick={() => setConfirmReset(true)}>Natijalarni o‘chirish</Button>
      </section>

      {confirmReset && (
        <Sheet title="Hamma natijalar o‘chirilsinmi?" onClose={() => setConfirmReset(false)}>
          <p>Ochkolar, tojlar, olov va statistika butunlay o‘chadi. Ularni qaytarib bo‘lmaydi. Ism, sinf va PIN qoladi.</p>
          <div className="stack">
            <Button onClick={() => setConfirmReset(false)}>Bekor qilish</Button>
            <Button tone="danger" onClick={reset}>O‘chirish</Button>
          </div>
        </Sheet>
      )}
    </main>
  );
}
