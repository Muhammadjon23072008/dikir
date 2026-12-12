import { useEffect } from "react";
import { practisedToday } from "../core/streak";
import { update } from "../core/store";
import type { AppState } from "../core/types";
import { Icon } from "./Icon";
import { Sheet } from "./ui";

const needsReminder = (state: AppState, now: Date) => !practisedToday(state.streak, now);

export const unreadCount = (state: AppState, now: Date): number =>
  state.notices.filter((notice) => !notice.read).length + (needsReminder(state, now) ? 1 : 0);

export function NoticesSheet({ state, onClose }: { state: AppState; onClose: () => void }) {
  // Marked as read when the sheet goes away, so new ones stay highlighted while it is open.
  useEffect(() => () => {
    update((current) => current.notices.some((notice) => !notice.read)
      ? { ...current, notices: current.notices.map((notice) => ({ ...notice, read: true })) }
      : current);
  }, []);
  const reminder = needsReminder(state, new Date());
  return (
    <Sheet title="Xabarlar" onClose={onClose}>
      <ul className="stack">
        {reminder && <li className="notice notice--new"><Icon name="flame" /><p>Bugun hali mashq qilmadingiz. Bitta mashq bajaring — olovingiz yonadi!</p></li>}
        {state.notices.map((notice) => (
          <li key={notice.id} className={`notice ${notice.read ? "" : "notice--new"}`}>
            <Icon name="star" />
            <p>{notice.text}<small>{new Date(notice.at).toLocaleDateString("ru-RU")}</small></p>
          </li>
        ))}
        {!reminder && state.notices.length === 0 && <li className="muted">Hozircha xabar yo‘q. Mashq qiling — yangiliklar shu yerda chiqadi.</li>}
      </ul>
    </Sheet>
  );
}
