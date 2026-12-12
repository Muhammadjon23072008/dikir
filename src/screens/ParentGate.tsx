import { useState } from "react";
import { Icon } from "../components/Icon";
import { Button, TopBar } from "../components/ui";
import { int } from "../core/random";
import { update } from "../core/store";

const PIN_LENGTH = 4;

/** Number pad with dots. Calls onComplete as soon as `length` digits are typed. */
function NumberPad({ length, masked, onComplete }: { length: number; masked?: boolean; onComplete: (value: string) => void }) {
  const [value, setValue] = useState("");
  const press = (digit: string) => {
    const next = value + digit;
    setValue(next.length === length ? "" : next);
    if (next.length === length) onComplete(next);
  };
  return (
    <>
      <p className="pin-dots" aria-label={`${value.length} ta raqam kiritildi`}>
        {Array.from({ length }, (_, i) => <span key={i} className={i < value.length ? "on" : ""}>{masked ? "" : value[i]}</span>)}
      </p>
      <div className="pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0"].map((digit) => digit
          ? <button key={digit} type="button" onClick={() => press(digit)}>{digit}</button>
          : <span key="gap" />)}
        <button type="button" aria-label="O‘chirish" onClick={() => setValue(value.slice(0, -1))}><Icon name="erase" size={28} /></button>
      </div>
    </>
  );
}

const newQuestion = () => ({ a: int(Math.random, 13, 19), b: int(Math.random, 12, 18) });

/**
 * Keeps the child out of the parent screen. It is a door, not a safe: everything is stored on
 * the phone itself. Creating or resetting the PIN needs a multiplication an adult can do.
 */
export function ParentGate({ pin, onOpen, onBack }: { pin: string | null; onOpen: () => void; onBack: () => void }) {
  const [step, setStep] = useState<"enter" | "adult" | "create">(pin ? "enter" : "adult");
  const [question, setQuestion] = useState(newQuestion);
  const [error, setError] = useState("");

  const checkPin = (value: string) => {
    if (value === pin) onOpen();
    else setError("PIN noto‘g‘ri. Qayta urinib ko‘ring.");
  };
  const checkAdult = (value: string) => {
    if (Number(value) === question.a * question.b) {
      setError("");
      setStep("create");
    } else {
      setQuestion(newQuestion());
      setError("Noto‘g‘ri. Mana yangi misol.");
    }
  };
  const create = (value: string) => {
    update((state) => ({ ...state, pin: value }));
    onOpen();
  };

  return (
    <main className="page gate">
      <TopBar title="Ota-onalar uchun" onBack={onBack} />
      {step === "enter" && <><h2>PIN kodni kiriting</h2><NumberPad key="enter" length={PIN_LENGTH} masked onComplete={checkPin} /></>}
      {step === "adult" && (
        <>
          <h2>{question.a} × {question.b} = ?</h2>
          <p className="muted">Bu bo‘lim kattalar uchun. Davom etish uchun misolni yeching.</p>
          <NumberPad key="adult" length={3} onComplete={checkAdult} />
        </>
      )}
      {step === "create" && <><h2>Yangi PIN kod o‘ylab toping</h2><p className="muted">4 ta raqam. Uni bolaga aytmang.</p><NumberPad key="create" length={PIN_LENGTH} onComplete={create} /></>}
      <p className="gate__error" role="alert">{error}</p>
      {step === "enter" && <Button tone="plain" onClick={() => { setError(""); setStep("adult"); }}>PIN esimdan chiqdi</Button>}
    </main>
  );
}
