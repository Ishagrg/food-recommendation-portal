import { APP_NAME } from "../config.js";
import { AlertIcon } from "./Icons.jsx";
import TasteShape from "./TasteShape.jsx";

// Small building blocks that are used on many pages.

export const buttonStyle =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 font-semibold text-white transition-opacity duration-150 hover:opacity-85 disabled:opacity-50";

export const quietButtonStyle =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink/25 bg-card px-6 font-semibold transition-colors duration-150 hover:border-ink disabled:opacity-50";

export const inputStyle = "min-h-12 w-full rounded-xl border border-ink/40 bg-card px-4 placeholder:text-muted";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-heading text-2xl font-semibold tracking-tight">
      <TasteShape tastes={{ spicy: 5, sweet: 3, salty: 4, sour: 3 }} label="" className="size-9" />
      {APP_NAME}
    </span>
  );
}

export function Field({ label, hint, id, as: Tag = "input", ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <Tag id={id} aria-describedby={hint && `${id}-hint`} {...props} className={`${inputStyle} ${Tag === "textarea" ? "min-h-24 py-3" : ""}`} />
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function ErrorMessage({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="flex items-start gap-3 rounded-xl border border-ink bg-card p-4 font-medium">
      <AlertIcon className="mt-0.5 size-5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Loading({ text = "Loading" }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-24 text-muted">
      <TasteShape tastes={{ spicy: 4, sweet: 4, salty: 4, sour: 4 }} label="" className="loading-shape size-20" />
      {text}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <TasteShape tastes={{ spicy: 1, sweet: 2, salty: 1, sour: 3 }} label="" className="size-28" />
      <h2 className="text-3xl">{title}</h2>
      {children}
    </div>
  );
}

// name: what a screen reader says, if it should be different from the label
export function Switch({ checked, onChange, label, name }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={name}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-2.5"
    >
      <span className={`flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-ink px-0.5 transition-colors duration-150 ${checked ? "bg-ink" : "bg-card"}`}>
        <span className={`size-4.5 rounded-full transition-transform duration-150 ${checked ? "translate-x-5 bg-white" : "bg-ink"}`} />
      </span>
      {label}
    </button>
  );
}
