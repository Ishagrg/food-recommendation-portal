import { TASTES } from "../config.js";
import { capitalise } from "../format.js";
import TasteShape from "./TasteShape.jsx";

const POSITION = {
  spicy: "col-start-2 row-start-1",
  sweet: "col-start-3 row-start-2 text-left",
  salty: "col-start-2 row-start-3",
  sour: "col-start-1 row-start-2 text-right",
};

// A large taste shape with the taste names around it.
export default function LabelledShape({ tastes, compare, label }) {
  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_3.5rem] items-center justify-items-stretch gap-2 text-center font-medium">
      <TasteShape tastes={tastes} compare={compare} guide label={label} className="col-start-2 row-start-2 w-full" />
      {TASTES.map((taste) => (
        <span key={taste} aria-hidden="true" className={POSITION[taste]}>
          {capitalise(taste)}
        </span>
      ))}
    </div>
  );
}
