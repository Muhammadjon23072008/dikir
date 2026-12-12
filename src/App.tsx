import { useCallback, useEffect, useState } from "react";
import { Icon, type IconName } from "./components/Icon";
import type { Navigate, Screen, Tab } from "./core/navigation";
import { useAppState } from "./core/store";
import { Home } from "./screens/Home";
import { LessonMap } from "./screens/LessonMap";
import { Missions } from "./screens/Missions";
import { Onboarding } from "./screens/Onboarding";
import { Parent } from "./screens/Parent";
import { ProfileScreen } from "./screens/ProfileScreen";
import { Result } from "./screens/Result";
import { Session } from "./screens/Session";
import { Stats } from "./screens/Stats";

const TABS: { tab: Tab; icon: IconName; label: string }[] = [
  { tab: "home", icon: "home", label: "Asosiy" },
  { tab: "map", icon: "path", label: "Darslar" },
  { tab: "stats", icon: "chart", label: "Natijalar" },
  { tab: "profile", icon: "user", label: "Profil" },
];

export function App() {
  const state = useAppState();
  // `visit` changes on every navigation, so "once more" starts a brand-new session.
  const [{ screen, visit }, setPlace] = useState<{ screen: Screen; visit: number }>({ screen: { name: "home" }, visit: 0 });
  const go: Navigate = useCallback((next) => {
    setPlace((place) => ({ screen: next, visit: place.visit + 1 }));
    window.scrollTo(0, 0);
  }, []);

  // iOS keeps the app in memory overnight: redraw on return, so the streak and the day are today's.
  const [, redraw] = useState(0);
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && redraw((n) => n + 1);
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  const { profile } = state;
  if (!profile) return <Onboarding />;

  const shared = { state, profile, go };
  switch (screen.name) {
    case "session": return <Session key={visit} profile={profile} mode={screen.mode} lessonId={screen.lessonId} go={go} />;
    case "result": return <Result key={visit} profile={profile} result={screen.result} rewards={screen.rewards} go={go} />;
    case "missions": return <Missions {...shared} />;
    case "parent": return <Parent {...shared} />;
    default:
      return (
        <div className="tabs-layout">
          {screen.name === "home" && <Home {...shared} />}
          {screen.name === "map" && <LessonMap {...shared} />}
          {screen.name === "stats" && <Stats {...shared} />}
          {screen.name === "profile" && <ProfileScreen {...shared} />}
          <nav className="tabbar" aria-label="Asosiy menyu">
            {TABS.map(({ tab, icon, label }) => (
              <button key={tab} type="button" aria-current={screen.name === tab ? "page" : undefined} onClick={() => go({ name: tab })}>
                <Icon name={icon} size={27} />{label}
              </button>
            ))}
          </nav>
        </div>
      );
  }
}
