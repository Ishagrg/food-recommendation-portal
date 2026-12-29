import { useEffect, useState } from "react";
import { useParams } from "react-router";
import api, { errorText } from "../../api/client.js";
import DishPhoto from "../../components/DishPhoto.jsx";
import { AlertIcon, HeartIcon, StarIcon } from "../../components/Icons.jsx";
import LabelledShape from "../../components/LabelledShape.jsx";
import PointMap from "../../components/PointMap.jsx";
import StarPicker from "../../components/StarPicker.jsx";
import { describeTastes } from "../../components/TasteShape.jsx";
import { buttonStyle, ErrorMessage, Loading, quietButtonStyle } from "../../components/ui.jsx";
import { TASTES } from "../../config.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { capitalise, formatPrice, restaurantName } from "../../format.js";

export default function DishPage() {
  const { dishId } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null); // { dish, myStars, isFavourite }
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/dishes/${dishId}`)
      .then((response) => setData(response.data))
      .catch((err) => setError(errorText(err)));
  }, [dishId]);

  async function rate(stars) {
    setError("");
    try {
      const response = await api.put(`/dishes/${dishId}/rating`, { stars });
      const { myStars, averageRating, ratingCount } = response.data;
      setData((current) => ({ ...current, myStars, dish: { ...current.dish, averageRating, ratingCount } }));
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function toggleFavourite() {
    setError("");
    try {
      const response = await api.request({ method: data.isFavourite ? "delete" : "put", url: `/dishes/${dishId}/favourite` });
      setData((current) => ({ ...current, isFavourite: response.data.isFavourite }));
    } catch (err) {
      setError(errorText(err));
    }
  }

  if (!data) {
    return error ? (
      <div className="mx-auto max-w-3xl p-5">
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    ) : (
      <Loading />
    );
  }

  const { dish, myStars, isFavourite } = data;
  const { restaurant } = dish;
  const [lng, lat] = restaurant.location.coordinates;

  return (
    <article className="mx-auto max-w-6xl px-5 py-4 lg:py-8">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-14">
        <figure>
          <div className="overflow-hidden rounded-3xl">
            <DishPhoto dish={dish} />
          </div>
          {dish.photo && dish.photoCredit && (
            <figcaption className="mt-2 text-sm text-muted">
              Photo:{" "}
              <a href={dish.photoCredit.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {dish.photoCredit.text}
              </a>
            </figcaption>
          )}
        </figure>

        <div>
          <h1 className="text-5xl lg:text-6xl">{dish.name}</h1>
          <p className="mt-2 text-lg text-muted">{restaurantName(restaurant)}</p>
          <p className="mt-5 text-lg">{dish.description}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-lg">
            <span className="font-semibold">{formatPrice(dish.price)}</span>
            <span className="inline-flex items-center gap-1.5">
              <StarIcon filled={dish.ratingCount > 0} />
              {dish.ratingCount > 0 ? `${dish.averageRating.toFixed(1)} (${dish.ratingCount})` : "Not rated yet"}
            </span>
            {dish.vegetarian && <span>Vegetarian</span>}
          </p>
          {!dish.available && <p className="mt-5 font-medium">Unavailable right now</p>}
          <button onClick={toggleFavourite} aria-pressed={isFavourite} className={`${isFavourite ? quietButtonStyle : buttonStyle} mt-7`}>
            <HeartIcon filled={isFavourite} />
            {isFavourite ? "Saved to favourites" : "Save to favourites"}
          </button>
          <div className="mt-4">
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        </div>
      </div>

      <TasteMatch userTastes={user.tastes} dish={dish} />

      <div className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-2 lg:gap-14">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl">Allergens</h2>
            <Allergens dish={dish} allergies={user.allergies} />
          </section>
          <section>
            <h2 className="text-2xl">Ingredients</h2>
            <p className="mt-2">{capitalise(dish.ingredients.join(", "))}</p>
          </section>
          <StarPicker value={myStars} onChange={rate} />
        </div>

        <section>
          <h2 className="text-2xl">{restaurantName(restaurant)}</h2>
          <address className="mt-2 mb-4 not-italic">
            {restaurant.address}
            <br />
            <a href={`tel:${restaurant.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {restaurant.phone}
            </a>
            <br />
            {restaurant.openingHours}
          </address>
          <PointMap point={{ lat, lng }} label={restaurant.name} />
        </section>
      </div>
    </article>
  );
}

// The dish's coloured shape with the user's shape as an outline on top.
function TasteMatch({ userTastes, dish }) {
  return (
    <section className="mt-14 grid items-center gap-8 border-t border-line pt-10 lg:grid-cols-2 lg:gap-14">
      <div className="mx-auto w-full max-w-md">
        <LabelledShape
          tastes={dish.tastes}
          compare={userTastes}
          label={`The dish: ${describeTastes(dish.tastes)}. Your taste: ${describeTastes(userTastes)}.`}
        />
      </div>
      <div className="mx-auto w-full max-w-md lg:mx-0">
        <h2 className="text-4xl lg:text-5xl">You and this dish</h2>
        <table className="mt-6 w-full text-left text-lg">
          <thead>
            <tr className="border-b border-ink">
              <th className="py-2 font-medium">Taste</th>
              <th className="py-2 text-right font-medium">
                You <span className="font-normal text-muted">(outline)</span>
              </th>
              <th className="py-2 text-right font-medium">
                Dish <span className="font-normal text-muted">(colour)</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {TASTES.map((taste) => (
              <tr key={taste} className="border-b border-line">
                <th scope="row" className="py-2.5 font-normal">
                  {capitalise(taste)}
                </th>
                <td className="py-2.5 text-right tabular-nums">{userTastes[taste]}</td>
                <td className="py-2.5 text-right tabular-nums">{dish.tastes[taste]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Allergens({ dish, allergies }) {
  const dangerous = dish.allergens.filter((allergen) => allergies.includes(allergen));

  return (
    <div className="mt-2 space-y-3">
      {dangerous.length > 0 && (
        <p className="flex items-start gap-3 rounded-xl border-2 border-ink bg-card p-4 font-semibold">
          <AlertIcon className="mt-0.5 size-5 shrink-0" />
          Contains {dangerous.join(" and ")}, which you are allergic to
        </p>
      )}
      <p>{dish.allergens.length > 0 ? capitalise(dish.allergens.join(", ")) : "None listed"}</p>
      <p className="text-muted">
        {dish.allergensConfirmed
          ? "The restaurant has confirmed that this list is complete."
          : "The restaurant has not confirmed this list. Ask before you order."}
      </p>
    </div>
  );
}
