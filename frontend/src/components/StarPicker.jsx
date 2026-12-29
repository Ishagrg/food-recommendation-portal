import { StarIcon } from "./Icons.jsx";

const NUMBERS = [1, 2, 3, 4, 5];

export default function StarPicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="font-heading text-2xl font-semibold tracking-tight">{value ? "Your rating" : "Tried it? Rate it"}</legend>
      <div className="mt-2 -ml-2 flex items-center">
        {NUMBERS.map((stars) => (
          <label
            key={stars}
            className="flex size-12 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-line/60 has-focus-visible:outline-3 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name="stars"
              value={stars}
              checked={value === stars}
              onChange={() => onChange(stars)}
              className="sr-only"
            />
            <StarIcon className="size-8" filled={value >= stars} />
            <span className="sr-only">{stars === 1 ? "1 star" : `${stars} stars`}</span>
          </label>
        ))}
        {value && <span className="ml-2 text-muted">{value} of 5</span>}
      </div>
    </fieldset>
  );
}
