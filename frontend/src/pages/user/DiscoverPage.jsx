import { useEffect, useState } from "react";
import { Link } from "react-router";
import api, { errorText } from "../../api/client.js";
import DishCard from "../../components/DishCard.jsx";
import { PinIcon } from "../../components/Icons.jsx";
import LocationChooser from "../../components/LocationChooser.jsx";
import { buttonStyle, EmptyState, ErrorMessage, inputStyle, Loading, quietButtonStyle, Switch } from "../../components/ui.jsx";
import { CURRENCY, TASTES } from "../../config.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { loadLocation, saveLocation } from "../../location.js";

const DISTANCES = [1, 2, 5, 10, 20]; // km
const START_FILTERS = { distance: 5, maxPrice: "", vegetarian: false };

export default function DiscoverPage() {
  const { user } = useAuth();
  const [point, setPoint] = useState(loadLocation);
  const [choosing, setChoosing] = useState(false);
  const [filters, setFilters] = useState(START_FILTERS);
  const [dishes, setDishes] = useState(null); // null while loading
  const [error, setError] = useState("");

  useEffect(() => {
    if (!point) return;
    const controller = new AbortController();

    // Wait a moment, so typing "500" sends one request and not three.
    const timer = setTimeout(async () => {
      try {
        const params = { ...point, ...filters, maxPrice: filters.maxPrice || undefined };
        const { data } = await api.get("/recommendations", { params, signal: controller.signal });
        setDishes(data.dishes);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) setError(errorText(err));
      }
    }, 250);

    // When the filters change again, forget the old request.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [point, filters]);

  function choosePoint(newPoint) {
    saveLocation(newPoint);
    setPoint(newPoint);
    setChoosing(false);
    setDishes(null);
  }

  if (!point || choosing) {
    return <LocationChooser current={point} onChoose={choosePoint} onCancel={point && (() => setChoosing(false))} />;
  }

  const noTastes = TASTES.every((taste) => user.tastes[taste] === 0);

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:py-10">
      <h1 className="text-5xl lg:text-7xl">For you</h1>

      <div className="mt-6 grid grid-cols-2 items-end gap-x-4 gap-y-3 md:flex md:flex-wrap">
        <button onClick={() => setChoosing(true)} className={`${quietButtonStyle} col-span-2`}>
          <PinIcon /> Change location
        </button>
        <label>
          <span className="mb-1 block text-sm font-medium">Distance</span>
          <select
            value={filters.distance}
            onChange={(event) => setFilters({ ...filters, distance: Number(event.target.value) })}
            className={inputStyle}
          >
            {DISTANCES.map((km) => (
              <option key={km} value={km}>
                Within {km} km
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-medium">Highest price ({CURRENCY})</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            placeholder="Any price"
            value={filters.maxPrice}
            onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })}
            className={`${inputStyle} md:w-40`}
          />
        </label>
        <div className="col-span-2 flex min-h-12 items-center">
          <Switch checked={filters.vegetarian} onChange={(vegetarian) => setFilters({ ...filters, vegetarian })} label="Vegetarian only" />
        </div>
      </div>

      {noTastes && (
        <p className="mt-6">
          You have not set your taste yet.{" "}
          <Link to="/tastes" className="font-semibold underline underline-offset-4">
            Set it for better matches
          </Link>
        </p>
      )}

      <div className="mt-6">
        <ErrorMessage>{error}</ErrorMessage>
      </div>

      {!dishes && !error && <Loading text="Finding dishes" />}

      {dishes?.length === 0 && (
        <EmptyState title="Nothing fits yet">
          <p>
            Try a longer distance or a higher price.
            {user.allergies.length > 0 && " Because of your allergies, we also hide dishes whose allergens are not confirmed."}
          </p>
          <button onClick={() => setFilters({ ...START_FILTERS, distance: 20 })} className={buttonStyle}>
            Search within 20 km
          </button>
        </EmptyState>
      )}

      {dishes?.length > 0 && (
        <>
          <p role="status" className="mt-2 mb-4 text-muted">
            {dishes.length} {dishes.length === 1 ? "dish" : "dishes"}, best match first
          </p>
          <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish, index) => (
              <DishCard key={dish._id} dish={dish} featured={index === 0} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
