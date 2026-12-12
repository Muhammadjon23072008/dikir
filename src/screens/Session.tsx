import { useCallback, useEffect, useRef, useState } from "react";
import { FigureSvg } from "../components/Figure";
import { Icon } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { TaskVisual } from "../components/TaskVisual";
import { Button, IconButton, ProgressBar, Sheet } from "../components/ui";
import type { Navigate } from "../core/navigation";
import { addTime, finishSession, POINTS, recordAnswer } from "../core/progress";
import { CHALLENGE_SECONDS, MAX_RETRIES, nextTask, planSession, randomSkill } from "../core/session";
import { play } from "../core/sound";
import { getState, setState } from "../core/store";
import type { Profile, SessionMode, Skill, Task } from "../core/types";

const PRAISE = ["Barakalla!", "Ajoyib!", "To‘ppa-to‘g‘ri!", "Zo‘r!", "Qoyil!"];
const MAX_SESSION_SECONDS = 30 * 60;

interface Step { skill: Skill; retry: boolean }

/** Plain text of a task for the parent's mistake list. */
function describe({ prompt, visual }: Task): string {
  switch (visual?.kind) {
    case "expression": return `${prompt}: ${visual.text}`;
    case "numbers": return `${prompt} ${visual.values.map((value) => value ?? "?").join(", ")}`;
    case "rect": return `${prompt}: ${visual.width} × ${visual.height} ${visual.unit}`;
    default: return prompt;
  }
}

export function Session({ profile, mode, lessonId, go }: { profile: Profile; mode: SessionMode; lessonId?: string; go: Navigate }) {
  const timed = mode === "challenge";
  const [plan] = useState(() => planSession(getState(), profile.grade, mode, lessonId, new Date()));
  const seen = useRef(new Set<string>());
  const [steps, setSteps] = useState<Step[]>(() =>
    timed ? [{ skill: randomSkill(plan), retry: false }] : plan.skills.map((skill) => ({ skill, retry: false })));
  const [index, setIndex] = useState(0);
  const [task, setTask] = useState(() => nextTask(steps[0].skill, plan.rng, seen.current));
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0, row: 0 });
  const [leaving, setLeaving] = useState(false);
  const [deadline] = useState(() => Date.now() + CHALLENGE_SECONDS * 1000);
  const [secondsLeft, setSecondsLeft] = useState(CHALLENGE_SECONDS);
  const startedAt = useRef(Date.now());
  const finished = useRef(false);

  const answered = chosen !== null;
  const isRight = chosen === task.correctIndex;

  const elapsedSeconds = () => Math.min(MAX_SESSION_SECONDS, Math.round((Date.now() - startedAt.current) / 1000));

  const leave = () => {
    finished.current = true;
    setState(addTime(getState(), elapsedSeconds(), new Date()));
    go({ name: "home" });
  };

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const now = new Date();
    const result = {
      mode, lessonId, grade: profile.grade, focusSkillId: plan.focusSkillId, correct: score.correct, total: score.total,
      seconds: elapsedSeconds(),
    };
    const done = finishSession(getState(), result, now);
    setState(done.state);
    play("win");
    go({ name: "result", result, rewards: done.rewards });
  }, [go, lessonId, mode, plan, profile.grade, score]);

  const next = useCallback(() => {
    const step = timed ? { skill: randomSkill(plan), retry: false } : steps[index + 1];
    if (!step) return finish();
    setTask(nextTask(step.skill, plan.rng, seen.current));
    setChosen(null);
    setIndex(index + 1);
  }, [finish, index, plan, steps, timed]);

  const answer = (choice: number) => {
    if (answered) return;
    const correct = choice === task.correctIndex;
    const retry = !timed && steps[index].retry;
    setChosen(choice);
    play(correct ? "correct" : "wrong");
    setState(recordAnswer(getState(), {
      skillId: task.skillId, question: describe(task), given: task.options[choice].label,
      expected: task.options[task.correctIndex].label, correct, retry,
    }, new Date()));
    setScore((s) => ({
      correct: s.correct + (correct && !retry ? 1 : 0),
      total: s.total + (retry ? 0 : 1),
      row: correct ? s.row + 1 : 0,
    }));
    // After a mistake a similar task is added at the end.
    if (!correct && !timed && steps.filter((step) => step.retry).length < MAX_RETRIES) {
      setSteps([...steps, { skill: steps[index].skill, retry: true }]);
    }
  };

  // Right answers move on by themselves; in the challenge, wrong ones do too.
  useEffect(() => {
    if (!answered || (!isRight && !timed)) return;
    const timer = setTimeout(next, timed ? (isRight ? 350 : 1100) : 1000);
    return () => clearTimeout(timer);
  }, [answered, isRight, next, timed]);

  useEffect(() => {
    if (!timed) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) finish();
    };
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [deadline, finish, timed]);

  // On small phones the explanation may start below the fold: bring its button into view.
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!answered) window.scrollTo(0, 0);
    else if (!isRight && !timed) feedback.current?.scrollIntoView({ block: "end" });
  }, [answered, isRight, timed]);

  const optionClass = (i: number) => {
    if (!answered) return "";
    if (i === task.correctIndex) return "is-right";
    return i === chosen ? "is-wrong" : "is-faded";
  };
  const hasFigures = task.options.some((option) => option.figure);
  const isStory = !task.visual && task.prompt.length > 45;

  return (
    <main className="session">
      <header className="session__top">
        <IconButton icon="close" label="Chiqish" onClick={() => setLeaving(true)} />
        {timed
          ? <ProgressBar value={secondsLeft} max={CHALLENGE_SECONDS} label="Qolgan vaqt" tone="coral" />
          : <ProgressBar value={index + (answered ? 1 : 0)} max={steps.length} label="Mashq" />}
        <b className="session__count">{timed ? `${secondsLeft} s` : `${Math.min(index + 1, steps.length)}/${steps.length}`}</b>
      </header>

      <section className="session__task" key={index}>
        <p className="session__skill">{!timed && steps[index]?.retry ? "Yana bir urinib ko‘ramiz" : plan.title}</p>
        <h1 className={isStory ? "is-story" : ""}>{task.prompt}</h1>
        {task.visual && <div className="session__visual"><TaskVisual visual={task.visual} /></div>}
      </section>

      <div className={`options ${hasFigures ? "options--figures" : ""}`}>
        {task.options.map((option, i) => (
          <button key={`${index}-${i}`} type="button" className={`option ${option.label.length > 9 ? "option--long" : ""} ${optionClass(i)}`} disabled={answered} onClick={() => answer(i)}
            aria-label={option.label}>
            {option.figure ? <FigureSvg figure={option.figure} size={72} /> : option.label}
            {answered && i === task.correctIndex && <span className="option__mark"><Icon name="check" size={20} /></span>}
          </button>
        ))}
      </div>

      <div className="session__feedback" aria-live="polite" ref={feedback}>
        {timed && <p className="session__score"><Icon name="bolt" size={22} /> {score.correct}</p>}
        {!timed && answered && isRight && (
          <div className="feedback feedback--right">
            <Mascot mood="cheer" fur={profile.fur} accessory={profile.accessory} size={78} className="is-hopping" />
            <p><b>{score.row >= 3 ? `Ketma-ket ${score.row} ta!` : PRAISE[index % PRAISE.length]}</b>+{steps[index].retry ? POINTS.retry : POINTS.correct} ochko</p>
          </div>
        )}
        {!timed && answered && !isRight && (
          <div className="feedback feedback--wrong">
            <div className="feedback__row">
              <Mascot mood="think" fur={profile.fur} accessory={profile.accessory} size={64} />
              <p><b>Hechqisi yo‘q!</b>{task.explain}</p>
            </div>
            <Button onClick={next}>Tushundim</Button>
          </div>
        )}
      </div>

      {leaving && (
        <Sheet title="Mashqni to‘xtatasizmi?" onClose={() => setLeaving(false)}>
          <p>Mashqni oxirigacha bajarsangiz, qo‘shimcha ochko olasiz va olovingiz yonadi.</p>
          <div className="stack">
            <Button onClick={() => setLeaving(false)}>Davom etish</Button>
            <Button tone="plain" onClick={leave}>Chiqish</Button>
          </div>
        </Sheet>
      )}
    </main>
  );
}
