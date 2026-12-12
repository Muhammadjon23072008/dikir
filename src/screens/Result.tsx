import { Icon, type IconName } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { Button } from "../components/ui";
import type { Navigate } from "../core/navigation";
import type { Profile, Reward, SessionResult } from "../core/types";

const REWARD_ICONS: Record<Reward["kind"], IconName> = {
  session: "check", skill: "star", crown: "crown", daily: "calendar", weekly: "list", streak: "flame", record: "bolt",
};
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: ["#FF7A59", "#FFC93C", "#19B5C4", "#7C6BF2", "#2DB56C"][i % 5],
  animationDelay: `${(i % 9) * 0.12}s`,
}));

export function Result({ profile, result, rewards, go }: { profile: Profile; result: SessionResult; rewards: Reward[]; go: Navigate }) {
  const share = result.total ? result.correct / result.total : 0;
  const good = result.mode === "challenge" ? result.correct > 0 : share >= 0.75;
  return (
    <main className="result">
      {good && <div className="confetti" aria-hidden="true">{CONFETTI.map((style, i) => <i key={i} style={style} />)}</div>}
      <Mascot mood={good ? "cheer" : "happy"} fur={profile.fur} accessory={profile.accessory} size={170} className="is-hopping" />
      <h1>{good ? `Barakalla, ${profile.name}!` : `Yaxshi harakat, ${profile.name}!`}</h1>
      <p className="result__score">{result.mode === "challenge" ? `60 soniyada ${result.correct} ta to‘g‘ri javob` : `${result.total} tadan ${result.correct} ta to‘g‘ri javob`}</p>
      {!good && <p>Har bir mashq bilan yanada kuchli bo‘lasiz. Yana bir marta urinib ko‘ring!</p>}
      <ul className="rewards">
        {rewards.map((reward, i) => (
          <li key={i} className={`reward reward--${reward.kind}`} style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
            <Icon name={REWARD_ICONS[reward.kind]} /><span>{reward.text}</span>{reward.points > 0 && <b>+{reward.points}</b>}
          </li>
        ))}
      </ul>
      <div className="result__actions">
        <Button onClick={() => go({ name: "session", mode: result.mode, lessonId: result.lessonId })}>{good && result.mode === "lesson" ? "Davom etish" : "Yana bir marta"}</Button>
        <Button tone="plain" onClick={() => go({ name: result.mode === "lesson" ? "map" : "home" })}>Tayyor</Button>
      </div>
    </main>
  );
}
