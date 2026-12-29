import { ALLERGENS } from "../config.js";
import { capitalise } from "../format.js";

// A group of checkboxes, drawn as large buttons.
export default function AllergenPicker({ legend, hint, selected, onChange }) {
  function toggle(allergen) {
    onChange(selected.includes(allergen) ? selected.filter((item) => item !== allergen) : [...selected, allergen]);
  }

  return (
    <fieldset>
      <legend className="font-heading text-2xl font-semibold tracking-tight">{legend}</legend>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {ALLERGENS.map((allergen) => (
          <label
            key={allergen}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/25 bg-card px-4 transition-colors duration-150 hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
          >
            <input type="checkbox" checked={selected.includes(allergen)} onChange={() => toggle(allergen)} className="sr-only" />
            {capitalise(allergen)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
