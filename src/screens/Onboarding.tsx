import { useState } from "react";
import { Mascot } from "../components/Mascot";
import { Button } from "../components/ui";
import { APP_NAME, DEFAULT_CHILD_NAME } from "../core/app";
import { update } from "../core/store";
import type { Grade } from "../core/types";
import { isIosSafariTab } from "../core/platform";

export function GradePicker({ value, onChange }: { value: Grade; onChange: (grade: Grade) => void }) {
  return (
    <div className="choices" role="radiogroup" aria-label="Sinf">
      {([1, 2, 3, 4] as Grade[]).map((grade) => (
        <button key={grade} type="button" role="radio" aria-checked={value === grade} className="choice" onClick={() => onChange(grade)}>
          <b>{grade}</b>-sinf
        </button>
      ))}
    </div>
  );
}

export function Onboarding() {
  const [name, setName] = useState(DEFAULT_CHILD_NAME);
  const [grade, setGrade] = useState<Grade>(2);

  const start = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    update((state) => ({ ...state, profile: { name: trimmed, grade, fur: "sand", accessory: "none" } }));
  };

  return (
    <main className="onboarding">
      <div className="onboarding__sky"><Mascot mood="cheer" size={190} className="is-hopping" /></div>
      <form className="onboarding__form" onSubmit={start}>
        <p className="onboarding__title">{APP_NAME}</p>
        <h1>Salom! Men Dikirman.</h1>
        <p>Keling, birga sakrab-sakrab matematika o‘rganamiz!</p>
        {isIosSafariTab() && (
          <p className="hint"><b>Avval ilovani o‘rnating:</b> Safari’da “Ulashish” tugmasini bosing va “Bosh ekranga qo‘shish”ni tanlang. Keyin ilovani bosh ekrandan oching — natijalar o‘sha yerda saqlanadi.</p>
        )}
        <label className="field">
          Ismingiz nima?
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={16} autoComplete="off" placeholder="Ismingizni yozing" />
        </label>
        <div className="field">
          Nechanchi sinfda o‘qiysiz?
          <GradePicker value={grade} onChange={setGrade} />
        </div>
        <Button type="submit" disabled={!name.trim()}>Boshladik!</Button>
      </form>
    </main>
  );
}
