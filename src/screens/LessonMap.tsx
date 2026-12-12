import { Icon } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { StatPills } from "../components/StatPills";
import type { Navigate } from "../core/navigation";
import { masteredCount } from "../core/progress";
import { currentLesson } from "../core/session";
import type { AppState, Profile } from "../core/types";
import { LESSONS } from "../data/curriculum";

const ROW = 136;
const NODE = 84;
const SWAY = [0, 34, 52, 34, 0, 10];
const nodeX = (index: number) => SWAY[index % SWAY.length];

/** A smooth trail through the centres of the round nodes. */
function trail(count: number): string {
  const x = (i: number) => nodeX(i) + NODE / 2;
  const y = (i: number) => i * ROW + ROW / 2;
  let d = `M${x(0)} ${y(0)}`;
  for (let i = 1; i < count; i++) {
    const middle = (y(i - 1) + y(i)) / 2;
    d += `C${x(i - 1)} ${middle} ${x(i)} ${middle} ${x(i)} ${y(i)}`;
  }
  return d;
}

export function LessonMap({ state, profile, go }: { state: AppState; profile: Profile; go: Navigate }) {
  const lessons = LESSONS[profile.grade];
  const current = currentLesson(state, profile.grade);
  return (
    <main className="map">
      <header className="map__head">
        <h1>{profile.grade}-sinf darslari</h1>
        <StatPills state={state} now={new Date()} />
      </header>
      <ol className="map__trail">
        <svg className="map__line" width="160" height={lessons.length * ROW} aria-hidden="true"><path d={trail(lessons.length)} /></svg>
        {lessons.map((lesson, i) => {
          const mastered = masteredCount(state, lesson);
          const crowned = !!state.crowns[lesson.id];
          const started = mastered > 0 || lesson.skills.some((skill) => state.skills[skill.id]);
          const complete = mastered === lesson.skills.length;
          const status = complete ? "Takrorlash" : started ? "Davom etish" : "Boshlash";
          const isCurrent = lesson === current && !crowned;
          return (
            <li key={lesson.id} style={{ height: ROW }}>
              <button type="button" className={`stop stop--${lesson.color} ${isCurrent ? "is-current" : ""}`} style={{ paddingLeft: nodeX(i) }}
                onClick={() => go({ name: "session", mode: "lesson", lessonId: lesson.id })}>
                <span className="stop__node">
                  {isCurrent && <Mascot fur={profile.fur} accessory={profile.accessory} size={62} className="stop__mascot is-hopping" />}
                  <span className="stop__glyph">{lesson.glyph}</span>
                  {crowned && <span className="stop__crown"><Icon name="crown" size={20} /></span>}
                </span>
                <span className="stop__text">
                  <b>{lesson.title}</b>
                  <small>{i + 1}-dars | {lesson.skills.length} ko‘nikma</small>
                  <span className="stop__foot">
                    <span className={`tag ${complete ? "tag--done" : started || isCurrent ? "tag--go" : ""}`}>{status}</span>
                    <span className="dots" aria-label={`${mastered} ta ko‘nikma o‘rganildi`}>
                      {lesson.skills.map((skill, n) => <i key={skill.id} className={n < mastered ? "on" : ""} />)}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
