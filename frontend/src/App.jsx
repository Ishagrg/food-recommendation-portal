import DishCard from "./components/DishCard.jsx";
import { Logo } from "./components/ui.jsx";
import TastePage from "./pages/user/TastePage.jsx";

// Design check: the taste page and one dish card with sample data.
const sampleDish = {
  _id: "sample",
  name: "Chicken choila",
  price: 380,
  restaurant: { name: "Asan Bhancha", isSample: true },
  distance: 640,
  ratingCount: 0,
  tastes: { spicy: 5, sweet: 1, salty: 4, sour: 2 },
  reason: "Matches your spicy taste",
};

export default function App() {
  return (
    <>
      <header className="px-5 py-4">
        <Logo />
      </header>
      <TastePage />
      <div className="mx-auto max-w-sm p-5">
        <DishCard dish={sampleDish} />
      </div>
    </>
  );
}
