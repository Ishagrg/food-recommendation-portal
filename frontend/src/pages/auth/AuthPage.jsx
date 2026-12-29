import { Logo } from "../../components/ui.jsx";
import TasteShape from "../../components/TasteShape.jsx";

// The shared frame of the login and register pages.
export default function AuthPage({ title, children }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-5 py-6 lg:grid-cols-2 lg:gap-20">
      <TasteShape
        tastes={{ spicy: 5, sweet: 3, salty: 4, sour: 3 }}
        label=""
        className="hidden w-full lg:block"
      />
      <div className="mx-auto w-full max-w-md self-start lg:self-center">
        <Logo />
        <h1 className="mt-10 mb-8 text-5xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}
