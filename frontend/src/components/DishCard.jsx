import { Link } from "react-router";
import { formatDistance, formatPrice, restaurantName, strongestTaste } from "../format.js";
import DishPhoto from "./DishPhoto.jsx";
import { StarIcon } from "./Icons.jsx";
import TasteShape from "./TasteShape.jsx";

// "featured" makes the first recommendation larger on wide screens.
export default function DishCard({ dish, featured = false }) {
  const taste = strongestTaste(dish.tastes);

  return (
    <article className={`group relative overflow-hidden rounded-3xl bg-card ${featured ? "flex flex-col sm:col-span-2 lg:row-span-2 lg:self-stretch" : ""}`}>
      <DishPhoto dish={dish} className="transition-opacity duration-200 group-hover:opacity-90" />

      <div className={featured ? "flex flex-1 flex-col justify-between p-5 lg:p-8" : "p-5"}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className={featured ? "text-2xl lg:text-5xl" : "text-2xl"}>
              {/* The link covers the whole card, so the tap area is large */}
              <Link to={`/dishes/${dish._id}`} className="after:absolute after:inset-0 after:rounded-3xl">
                {dish.name}
              </Link>
            </h2>
            <p className="mt-1 text-muted">{restaurantName(dish.restaurant)}</p>
          </div>

          <div className="shrink-0 text-center">
            <TasteShape tastes={dish.tastes} className={featured ? "size-16 lg:size-44" : "size-16"} />
            {taste && <p className="mt-0.5 text-sm text-muted">{taste}</p>}
          </div>
        </div>

        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold">{formatPrice(dish.price)}</span>
          {dish.distance != null && <span>{formatDistance(dish.distance)}</span>}
          <span className="inline-flex items-center gap-1">
            <StarIcon className="size-4" filled={dish.ratingCount > 0} />
            {dish.ratingCount > 0 ? `${dish.averageRating.toFixed(1)} (${dish.ratingCount})` : "Not rated yet"}
          </span>
        </p>

        {dish.available === false && <p className="mt-3 font-medium">Unavailable right now</p>}
        {dish.reason && <p className="mt-3 border-t border-line pt-3">{dish.reason}</p>}
      </div>
    </article>
  );
}
