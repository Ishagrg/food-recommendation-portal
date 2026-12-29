import { useEffect, useState } from "react";
import { Link } from "react-router";
import api, { errorText } from "../../api/client.js";
import DishCard from "../../components/DishCard.jsx";
import { buttonStyle, EmptyState, ErrorMessage, Loading } from "../../components/ui.jsx";

export default function FavouritesPage() {
  const [dishes, setDishes] = useState(null); // null while loading
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/favourites")
      .then(({ data }) => setDishes(data.dishes))
      .catch((err) => setError(errorText(err)));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 lg:py-10">
      <h1 className="mb-8 text-5xl lg:text-7xl">Favourites</h1>
      <ErrorMessage>{error}</ErrorMessage>
      {!dishes && !error && <Loading />}
      {dishes?.length === 0 && (
        <EmptyState title="No favourites yet">
          <p>Save a dish and it appears here.</p>
          <Link to="/discover" className={buttonStyle}>
            Find dishes
          </Link>
        </EmptyState>
      )}
      <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dishes?.map((dish) => (
          <DishCard key={dish._id} dish={dish} />
        ))}
      </div>
    </div>
  );
}
