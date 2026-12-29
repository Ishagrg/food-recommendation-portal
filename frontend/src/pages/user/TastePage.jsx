import { useState } from "react";
import { useNavigate } from "react-router";
import api, { errorText } from "../../api/client.js";
import AllergenPicker from "../../components/AllergenPicker.jsx";
import LabelledShape from "../../components/LabelledShape.jsx";
import TasteSliders from "../../components/TasteSliders.jsx";
import { buttonStyle, ErrorMessage } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function TastePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [tastes, setTastes] = useState(user.tastes);
  const [allergies, setAllergies] = useState(user.allergies);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.put("/preferences", { tastes, allergies });
      setUser({ ...user, ...data });
      navigate("/discover");
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form className="mx-auto max-w-6xl px-5 py-6 lg:py-10" onSubmit={save}>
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

      <div className="mt-10 space-y-4">
        <ErrorMessage>{error}</ErrorMessage>
        <button disabled={busy} className={`${buttonStyle} w-full sm:w-auto`}>
          {busy ? "Saving" : "Save and see dishes"}
        </button>
      </div>
    </form>
  );
}
