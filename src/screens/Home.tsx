import { useState } from "react";
import { Icon, type IconName } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { NoticesSheet, unreadCount } from "../components/Notices";
import { StatPills } from "../components/StatPills";
import { TotalsCard } from "../components/Totals";
import { Button, IconButton } from "../components/ui";
import { WeeklyGoal } from "../components/WeeklyGoals";
import { APP_NAME } from "../core/app";
import { dayKey, daysLeftInWeek } from "../core/dates";
import type { Navigate, Screen } from "../core/navigation";
import { currentLesson } from "../core/session";
import { practisedToday } from "../core/streak";
import type { AppState, Profile } from "../core/types";
import { weeklyProgress } from "../core/weekly";

const SECTIONS: { label: string; icon: IconName; color: string; screen: Screen }[] = [
  { label: "Siz uchun", icon: "heart", color: "coral", screen: { name: "session", mode: "forYou" } },
  { label: "Challenge", icon: "bolt", color: "violet", screen: { name: "session", mode: "challenge" } },
  { label: "Kunlik", icon: "calendar", color: "blue", screen: { name: "session", mode: "daily" } },
  { label: "Topshiriq", icon: "list", color: "green", screen: { name: "missions" } },
];

export function Home({ state, profile, go }: { state: AppState; profile: Profile; go: Navigate }) {
  const [showNotices, setShowNotices] = useState(false);
  const now = new Date();
  const lesson = currentLesson(state, profile.grade);
  const goals = weeklyProgress(state, now);
  const open = goals.filter((goal) => !goal.done);
  const doneCount = goals.length - open.length;
  const dailyDone = !!state.days[dayKey(now)]?.dailyDone;

  return (
    <main className="home">
      <header className="sky">
        <p className="sky__title">{APP_NAME}</p>
        <div className="sky__row">
          <button type="button" className="avatar" aria-label="Profil" onClick={() => go({ name: "profile" })}>
            <Mascot fur={profile.fur} accessory={profile.accessory} size={62} />
          </button>
          <p className="sky__name"><b>{profile.name}</b>{profile.grade}-sinf</p>
          <IconButton icon="bell" label="Xabarlar" badge={unreadCount(state, now)} onClick={() => setShowNotices(true)} />
        </div>
        <StatPills state={state} now={now} />
        <div className="hero">
          <div className="hero__bubble">
            <p>{practisedToday(state.streak, now) ? "Bugun zo‘r mashq qildingiz! Yana davom etamizmi?" : `Salom, ${profile.name}! Bugun nimani o‘rganamiz?`}</p>
            <Button onClick={() => go({ name: "session", mode: "lesson", lessonId: lesson.id })}>{lesson.title}</Button>
          </div>
          <Mascot fur={profile.fur} accessory={profile.accessory} size={132} className="is-breathing" />
        </div>
      </header>

      <nav className="sections" aria-label="Bo‘limlar">
        {SECTIONS.map(({ label, icon, color, screen }) => (
          <button key={label} type="button" className={`section-button stop--${color}`} onClick={() => go(screen)}>
            <span className="section-button__disc">
              <Icon name={icon} size={32} />
              {label === "Kunlik" && dailyDone && <span className="section-button__done"><Icon name="check" size={16} /></span>}
            </span>
            {label}
          </button>
        ))}
      </nav>

      <section className="block">
        <header className="block__head">
          <h2>Haftalik topshiriqlar</h2>
          <span className="muted">{daysLeftInWeek(now)} kun qoldi</span>
        </header>
        <div className="card stack">
          {doneCount > 0 && (
            <p className="praise"><Icon name="star" size={22} /><span><b>Barakalla, {profile.name}!</b> {open.length ? `${doneCount} ta haftalik topshiriq bajarildi.` : "Bu haftaning hamma topshiriqlari bajarildi."}</span></p>
          )}
          {open.length > 0 && (
            <>
              <ul className="stack">{open.slice(0, 2).map((goal) => <WeeklyGoal key={goal.id} goal={goal} />)}</ul>
              <Button onClick={() => go({ name: "session", mode: open[0].mode })}>Davom etish</Button>
            </>
          )}
        </div>
      </section>

      <section className="block">
        <header className="block__head"><h2>Umumiy natijalar</h2></header>
        <TotalsCard state={state} />
      </section>

      {showNotices && <NoticesSheet state={state} onClose={() => setShowNotices(false)} />}
    </main>
  );
}
