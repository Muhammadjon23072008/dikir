import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { play } from "../core/sound";
import { Icon, type IconName } from "./Icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: "primary" | "plain" | "danger";
}

export function Button({ tone = "primary", className = "", onClick, ...rest }: ButtonProps) {
  return (
    <button type="button" className={`button button--${tone} ${className}`}
      onClick={(event) => { play("tap"); onClick?.(event); }} {...rest} />
  );
}

export function IconButton({ icon, label, onClick, badge }: { icon: IconName; label: string; onClick: () => void; badge?: number }) {
  return (
    <button type="button" className="icon-button" aria-label={badge ? `${label} (${badge})` : label} onClick={onClick}>
      <Icon name={icon} />
      {!!badge && <span className="icon-button__badge">{badge}</span>}
    </button>
  );
}

export function ProgressBar({ value, max, label, tone = "teal" }: { value: number; max: number; label: string; tone?: string }) {
  return (
    <div className={`progress progress--${tone}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  );
}

/** Bottom sheet: opens within reach of the thumb. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <header className="sheet__head">
          <h2>{title}</h2>
          <IconButton icon="close" label="Yopish" onClick={onClose} />
        </header>
        {children}
      </section>
    </div>
  );
}

export function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="topbar">
      <IconButton icon="back" label="Orqaga" onClick={onBack} />
      <h1>{title}</h1>
    </header>
  );
}
