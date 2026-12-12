import { useState } from "react";
import { exportBackup, importBackup } from "../core/backup";
import { getState, setState } from "../core/store";
import { Button, Sheet } from "./ui";

/** Saves and restores progress, for example before moving to another phone. */
export function BackupSection() {
  const [sheet, setSheet] = useState<"save" | "restore" | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  const open = (next: "save" | "restore") => {
    setCode(next === "save" ? exportBackup(getState()) : "");
    setMessage("");
    setSheet(next);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Nusxa olindi. Uni xabar yoki eslatma qilib saqlang.");
    } catch {
      setMessage("Nusxa olinmadi. Matnni bosib turib, o‘zingiz nusxalang.");
    }
  };
  const restore = () => {
    const state = importBackup(code);
    if (!state) return setMessage("Kod noto‘g‘ri yoki to‘liq emas.");
    setState({ ...state, pin: getState().pin });
    setMessage("Natijalar tiklandi.");
  };

  return (
    <section className="block">
      <header className="block__head"><h2>Zaxira nusxa</h2></header>
      <div className="card stack">
        <p className="muted">Natijalar shu telefonda o‘zi saqlanadi. Telefonni almashtirish yoki ilovani o‘chirishdan oldin nusxa oling.</p>
        <Button tone="plain" onClick={() => open("save")}>Nusxa olish</Button>
        <Button tone="plain" onClick={() => open("restore")}>Nusxadan tiklash</Button>
      </div>
      {sheet && (
        <Sheet title={sheet === "save" ? "Zaxira kodi" : "Nusxadan tiklash"} onClose={() => setSheet(null)}>
          {sheet === "restore" && <p>Saqlangan kodni shu yerga qo‘ying. Hozirgi natijalar uning o‘rniga almashadi.</p>}
          <textarea className="backup-code" rows={5} aria-label="Zaxira kodi" readOnly={sheet === "save"} value={code}
            autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(event) => setCode(event.target.value)} />
          <p role="status">{message}</p>
          {sheet === "save"
            ? <Button onClick={() => void copy()}>Nusxalash</Button>
            : <Button onClick={restore} disabled={!code.trim()}>Tiklash</Button>}
        </Sheet>
      )}
    </section>
  );
}
