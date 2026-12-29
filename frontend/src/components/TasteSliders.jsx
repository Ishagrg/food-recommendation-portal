import { TASTES } from "../config.js";
import { capitalise } from "../format.js";

const FILL = {
  spicy: "var(--color-spicy)",
  sweet: "var(--color-sweet)",
  salty: "var(--color-salty)",
  sour: "var(--color-sour)",
};

export default function TasteSliders({ tastes, onChange, compact = false }) {
  return (
    <div className={compact ? "space-y-3" : "space-y-6"}>
      {TASTES.map((taste) => (
        <div key={taste}>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`taste-${taste}`} className={compact ? "font-medium" : "font-heading text-2xl font-semibold"}>
              {capitalise(taste)}
            </label>
            <span className="tabular-nums text-muted">
              <span className="font-semibold text-ink">{tastes[taste]}</span> of 5
            </span>
          </div>
          <input
            id={`taste-${taste}`}
            type="range"
            min="0"
            max="5"
            step="1"
            value={tastes[taste]}
            onChange={(event) => onChange({ ...tastes, [taste]: Number(event.target.value) })}
            className="taste-slider"
            style={{ "--taste": FILL[taste], "--filled": `${(tastes[taste] / 5) * 100}%` }}
          />
        </div>
      ))}
    </div>
  );
}

