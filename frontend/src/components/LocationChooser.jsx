import { useState } from "react";
import PointMap from "./PointMap.jsx";
import { buttonStyle, ErrorMessage, quietButtonStyle } from "./ui.jsx";

const MESSAGES = {
  1: "Your browser is not sharing your location. You can allow it in the browser settings, or choose a point on the map.",
  2: "We could not find your location. Choose a point on the map instead.",
  3: "Finding your location took too long. Try again, or choose a point on the map.",
};

export default function LocationChooser({ current, onChoose, onCancel }) {
  const [point, setPoint] = useState(current);
  const [error, setError] = useState("");
  const [searching, setSearching] = useState(false);

  function useMyLocation() {
    if (!navigator.geolocation) return setError(MESSAGES[2]);
    setError("");
    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onChoose({ lat: coords.latitude, lng: coords.longitude }),
      (err) => {
        setError(MESSAGES[err.code] ?? MESSAGES[2]);
        setSearching(false);
      },
      { timeout: 10000 },
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-6 lg:py-10">
      <h1 className="text-5xl">Where are you?</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={useMyLocation} disabled={searching} className={point ? quietButtonStyle : buttonStyle}>
          {searching ? "Finding you" : "Use my location"}
        </button>
        {onCancel && (
          <button onClick={onCancel} className={quietButtonStyle}>
            Cancel
          </button>
        )}
      </div>
      <div className="mt-4">
        <ErrorMessage>{error}</ErrorMessage>
      </div>

      <h2 className="mt-8 mb-3 text-2xl">Or tap a point on the map</h2>
      <PointMap point={point} onPick={setPoint} label="Your chosen point" className="h-[55vh] max-h-[30rem]" />
      {point && (
        <button onClick={() => onChoose(point)} className={`${buttonStyle} mt-4 w-full sm:w-auto`}>
          Search from this point
        </button>
      )}
    </section>
  );
}
