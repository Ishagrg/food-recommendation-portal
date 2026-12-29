import { useId } from "react";
import { TASTES } from "../config.js";
import { useAnimatedTastes } from "./useAnimatedTastes.js";

// The drawing area is 200 x 200 with the middle at (0, 0).
const SMALLEST = 14; // so a taste of 0 is still a visible dot
const LARGEST = 92;

// The direction each taste points to: up, right, down, left.
const DIRECTION = {
  spicy: [0, -1],
  sweet: [1, 0],
  salty: [0, 1],
  sour: [-1, 0],
};

const COLOUR = {
  spicy: "var(--color-spicy)",
  sweet: "var(--color-sweet)",
  salty: "var(--color-salty)",
  sour: "var(--color-sour)",
};

const LARGEST_TASTES = { spicy: 5, sweet: 5, salty: 5, sour: 5 };

// Turn a score from 0 to 5 into a distance from the middle.
function toRadius(score) {
  return SMALLEST + (score / 5) * (LARGEST - SMALLEST);
}

// Draw a closed, soft curve through the four points.
// SOFTNESS 0 gives a sharp diamond, 0.55 gives an ellipse.
const SOFTNESS = 0.32;

export function shapePath(tastes) {
  const top = toRadius(tastes.spicy);
  const right = toRadius(tastes.sweet);
  const bottom = toRadius(tastes.salty);
  const left = toRadius(tastes.sour);
  const s = SOFTNESS;

  return [
    `M 0 ${-top}`,
    `C ${right * s} ${-top}, ${right} ${-top * s}, ${right} 0`,
    `C ${right} ${bottom * s}, ${right * s} ${bottom}, 0 ${bottom}`,
    `C ${-left * s} ${bottom}, ${-left} ${bottom * s}, ${-left} 0`,
    `C ${-left} ${-top * s}, ${-left * s} ${-top}, 0 ${-top}`,
    "Z",
  ].join(" ");
}

export function describeTastes(tastes) {
  return TASTES.map((taste) => `${taste} ${tastes[taste]}`).join(", ") + " out of 5";
}

// tastes:  the coloured shape
// compare: an optional second shape, drawn as an outline on top
// guide:   also draw a thin line that shows the largest possible shape
// label:   text for screen readers. Use "" when the shape is only decoration
export default function TasteShape({ tastes, compare, guide = false, label, className = "" }) {
  const id = useId();
  const current = useAnimatedTastes(tastes);
  const currentCompare = useAnimatedTastes(compare ?? tastes);
  const path = shapePath(current);

  const accessibility =
    label === "" ? { "aria-hidden": true } : { role: "img", "aria-label": label ?? `Taste: ${describeTastes(tastes)}` };

  return (
    <svg viewBox="-100 -100 200 200" className={className} {...accessibility}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={path} />
        </clipPath>
        {TASTES.map((taste) => (
          <radialGradient key={taste} id={`${id}-${taste}`}>
            <stop offset="0%" stopColor={COLOUR[taste]} />
            <stop offset="45%" stopColor={COLOUR[taste]} stopOpacity="0.85" />
            <stop offset="100%" stopColor={COLOUR[taste]} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      {guide && <path d={shapePath(LARGEST_TASTES)} fill="none" stroke="var(--color-line)" strokeWidth="1" />}

      {/* Four soft colours, one at each point, cut to the shape */}
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="-100" y="-100" width="200" height="200" fill="#ecede6" />
        {TASTES.map((taste) => {
          const radius = toRadius(current[taste]);
          const [x, y] = DIRECTION[taste];
          return <circle key={taste} cx={x * radius} cy={y * radius} r={radius * 1.05} fill={`url(#${id}-${taste})`} />;
        })}
      </g>

      {compare && (
        <path d={shapePath(currentCompare)} fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      )}
    </svg>
  );
}
