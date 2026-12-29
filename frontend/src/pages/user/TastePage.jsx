import { useState } from "react";
import AllergenPicker from "../../components/AllergenPicker.jsx";
import LabelledShape from "../../components/LabelledShape.jsx";
import TasteSliders from "../../components/TasteSliders.jsx";
import { buttonStyle } from "../../components/ui.jsx";

export default function TastePage() {
  const [tastes, setTastes] = useState({ spicy: 4, sweet: 1, salty: 3, sour: 2 });
  const [allergies, setAllergies] = useState([]);

  return (
    <form className="mx-auto max-w-6xl px-5 py-8 lg:py-14" onSubmit={(event) => event.preventDefault()}>
      <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div>
          <h1 className="text-5xl lg:text-7xl">Your taste</h1>
          <div className="mx-auto mt-6 max-w-sm lg:max-w-xl">
            <LabelledShape tastes={tastes} />
          </div>
        </div>
        <TasteSliders tastes={tastes} onChange={setTastes} />
      </div>

      <div className="mt-14 border-t border-line pt-10">
        <AllergenPicker
          legend="Any allergies?"
          hint="We hide dishes that contain them, and dishes where the restaurant has not confirmed its allergens."
          selected={allergies}
          onChange={setAllergies}
        />
      </div>

      <button className={`${buttonStyle} mt-10 w-full sm:w-auto`}>Save my taste</button>
    </form>
  );
}
