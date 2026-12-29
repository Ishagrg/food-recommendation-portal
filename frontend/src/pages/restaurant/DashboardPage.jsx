import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import api, { errorText } from "../../api/client.js";
import DishPhoto from "../../components/DishPhoto.jsx";
import { StarIcon } from "../../components/Icons.jsx";
import { buttonStyle, EmptyState, ErrorMessage, Loading, Switch } from "../../components/ui.jsx";
import { capitalise, formatPrice, restaurantName } from "../../format.js";

export default function DashboardPage() {
  const [restaurant, setRestaurant] = useState(undefined); // undefined while loading, null if there is none
  const [dishes, setDishes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const { data } = await api.get("/my-restaurant");
      if (data.restaurant) {
        const response = await api.get("/my-restaurant/dishes");
        setDishes(response.data.dishes);
      }
      setRestaurant(data.restaurant);
    }
    load().catch((err) => setError(errorText(err)));
  }, []);

  async function changeStatus(dish, status) {
    setError("");
    try {
      await api.patch(`/my-restaurant/dishes/${dish._id}`, status);
      setDishes((current) => current.map((item) => (item._id === dish._id ? { ...item, ...status } : item)));
    } catch (err) {
      setError(errorText(err));
    }
  }

  if (restaurant === null) return <Navigate to="/restaurant/profile" replace />;
  if (!restaurant) {
    return error ? (
      <div className="mx-auto max-w-4xl p-5">
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    ) : (
      <Loading />
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">{restaurantName(restaurant)}</h1>
        {dishes.length > 0 && (
          <Link to="/restaurant/dishes/new" className={buttonStyle}>
            Add a dish
          </Link>
        )}
      </div>

      {!restaurant.approved && (
        <div role="status" className="mt-5 rounded-2xl border border-ink bg-card p-5">
          <h2 className="text-xl">Waiting for approval</h2>
          <p className="mt-1">You can add your dishes now. Visitors will see them after we approve your restaurant.</p>
        </div>
      )}

      <div className="mt-5">
        <ErrorMessage>{error}</ErrorMessage>
      </div>

      {dishes.length === 0 ? (
        <EmptyState title="No dishes yet">
          <Link to="/restaurant/dishes/new" className={buttonStyle}>
            Add your first dish
          </Link>
        </EmptyState>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-2xl bg-card">
          {dishes.map((dish) => (
            <DishRow key={dish._id} dish={dish} onChange={(status) => changeStatus(dish, status)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function DishRow({ dish, onChange }) {
  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="w-20 shrink-0 overflow-hidden rounded-lg">
          <DishPhoto dish={dish} />
        </div>
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="text-lg">{dish.name}</h2>
          <p className="flex flex-wrap items-center gap-x-3 text-muted">
            <span>{formatPrice(dish.price)}</span>
            <span className="inline-flex items-center gap-1">
              <StarIcon className="size-4" filled={dish.ratingCount > 0} />
              {dish.ratingCount > 0 ? `${dish.averageRating.toFixed(1)} (${dish.ratingCount})` : "Not rated yet"}
            </span>
          </p>
        </div>
        <Switch
          checked={dish.available}
          onChange={(available) => onChange({ available })}
          label={<span className="w-24 text-left">{dish.available ? "Available" : "Unavailable"}</span>}
          name={`${dish.name} is available`}
        />
        <Link
          to={`/restaurant/dishes/${dish._id}`}
          aria-label={`Edit ${dish.name}`}
          className="inline-flex min-h-11 items-center px-2 font-medium underline underline-offset-4"
        >
          Edit
        </Link>
      </div>

      {!dish.allergensConfirmed && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-ground px-4 py-2">
          <p>
            <span className="font-medium">Allergens: </span>
            {dish.allergens.length > 0 ? dish.allergens.map(capitalise).join(", ") : "none"}. Is this list complete?
          </p>
          <button
            onClick={() => onChange({ allergensConfirmed: true })}
            aria-label={`Confirm the allergens of ${dish.name}`}
            className="min-h-11 font-semibold underline underline-offset-4"
          >
            Yes, confirm
          </button>
        </div>
      )}
    </li>
  );
}
