import { Mascot } from "../components/Mascot";
import { Button, TopBar } from "../components/ui";
import { WeeklyGoal } from "../components/WeeklyGoals";
import { daysLeftInWeek } from "../core/dates";
import type { Navigate } from "../core/navigation";
import { POINTS } from "../core/progress";
import { weakSkills } from "../core/session";
import type { AppState, Profile } from "../core/types";
import { weeklyProgress } from "../core/weekly";

export function Missions({ state, profile, go }: { state: AppState; profile: Profile; go: Navigate }) {
  const now = new Date();
  const weak = weakSkills(state, profile.grade);
  return (
    <main className="page">
      <TopBar title="Topshiriqlar" onBack={() => go({ name: "home" })} />
      <section className="block">
        <header className="block__head"><h2>Xatolar ustida ishlash</h2></header>
        <div className="card mistakes-card">
          <Mascot mood={weak.length ? "think" : "cheer"} fur={profile.fur} accessory={profile.accessory} size={92} />
          {weak.length
            ? <div className="stack"><p>Mana shularni yana bir mashq qilamiz: {weak.slice(0, 3).map((skill) => skill.name.toLowerCase()).join(", ")}.</p>
              <Button onClick={() => go({ name: "session", mode: "mistakes" })}>Boshlash</Button></div>
            : <p>Hozir takrorlanadigan xatolar yo‘q. Xato qilsangiz, shu yerda birga tuzatamiz.</p>}
        </div>
      </section>
      <section className="block">
        <header className="block__head"><h2>Haftalik topshiriqlar</h2><span className="muted">{daysLeftInWeek(now)} kun qoldi</span></header>
        <ul className="stack">
          {weeklyProgress(state, now).map((goal) => (
              <WeeklyGoal key={goal.id} goal={goal} boxed>
                {goal.done
                  ? <p className="goal__praise">Barakalla, {profile.name}! +{POINTS.weekly} ochko olindi.</p>
                  : <Button tone="plain" onClick={() => go({ name: "session", mode: goal.mode })}>Davom etish</Button>}
              </WeeklyGoal>
          ))}
        </ul>
      </section>
    </main>
  );
}
