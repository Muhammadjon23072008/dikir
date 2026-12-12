import { useState } from "react";
import { Icon } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { Button } from "../components/ui";
import type { Navigate } from "../core/navigation";
import { update } from "../core/store";
import type { Accessory, AppState, Fur, Profile } from "../core/types";
import { GradePicker } from "./Onboarding";

const FURS: [Fur, string][] = [["sand", "Qumrang"], ["ginger", "Malla"], ["grey", "Kulrang"], ["cocoa", "Jigarrang"]];
const ACCESSORIES: [Accessory, string][] = [["none", "Oddiy"], ["cap", "Do‘ppi"], ["scarf", "Sharf"]];

export function ProfileScreen({ state, profile, go }: { state: AppState; profile: Profile; go: Navigate }) {
  const [name, setName] = useState(profile.name);
  const change = (patch: Partial<Profile>) => update((s) => ({ ...s, profile: { ...profile, ...patch } }));
  return (
    <main className="page page--tab">
      <div className="profile-hero"><Mascot fur={profile.fur} accessory={profile.accessory} size={150} mood="cheer" /></div>
      <div className="block stack stack--wide">
        <div className="field">Dikir’ning rangi
          <div className="choices" role="radiogroup" aria-label="Dikir’ning rangi">
            {FURS.map(([fur, label]) => (
              <button key={fur} type="button" role="radio" aria-checked={profile.fur === fur} aria-label={label} className="choice choice--look" onClick={() => change({ fur })}>
                <Mascot fur={fur} size={58} />
              </button>
            ))}
          </div>
        </div>
        <div className="field">Kiyimi
          <div className="choices choices--3" role="radiogroup" aria-label="Kiyimi">
            {ACCESSORIES.map(([accessory, label]) => (
              <button key={accessory} type="button" role="radio" aria-checked={profile.accessory === accessory} className="choice choice--look" onClick={() => change({ accessory })}>
                <Mascot fur={profile.fur} accessory={accessory} size={58} />{label}
              </button>
            ))}
          </div>
        </div>
        <label className="field">Ismingiz
          <input value={name} maxLength={16} autoComplete="off" onChange={(event) => setName(event.target.value)}
            onBlur={() => (name.trim() ? change({ name: name.trim() }) : setName(profile.name))}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />
        </label>
        <div className="field">Sinfingiz<GradePicker value={profile.grade} onChange={(grade) => change({ grade })} /></div>
        <Button tone="plain" aria-pressed={state.sound} onClick={() => update((s) => ({ ...s, sound: !s.sound }))}>
          <Icon name={state.sound ? "soundOn" : "soundOff"} /> {state.sound ? "Ovoz yoqilgan" : "Ovoz o‘chirilgan"}
        </Button>
        <Button tone="plain" onClick={() => go({ name: "parent" })}><Icon name="lock" /> Ota-onalar uchun</Button>
      </div>
    </main>
  );
}
