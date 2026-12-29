import { useState } from "react";
import TasteShape from "./TasteShape.jsx";

// Every photo is cropped to the same 4:3 ratio.
// If there is no photo, or it does not load, we show the taste shape.
export default function DishPhoto({ dish, className = "" }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const hasPhoto = dish.photo && dish.photo !== failedUrl;

  return (
    <div className={`aspect-4/3 w-full overflow-hidden bg-line/50 ${className}`}>
      {hasPhoto ? (
        <img
          src={dish.photo}
          alt={dish.name}
          loading="lazy"
          onError={() => setFailedUrl(dish.photo)}
          className="size-full object-cover"
        />
      ) : (
        <TasteShape tastes={dish.tastes} label={`No photo. Taste shape of ${dish.name}`} className="size-full p-[8%]" />
      )}
    </div>
  );
}
