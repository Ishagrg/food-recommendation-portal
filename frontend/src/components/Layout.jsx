import { useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { Logo } from "./ui.jsx";

const LINKS = {
  user: [
    { to: "/discover", text: "For you" },
    { to: "/favourites", text: "Favourites" },
    { to: "/tastes", text: "Your taste" },
  ],
  restaurant: [
    { to: "/restaurant", text: "Dishes" },
    { to: "/restaurant/profile", text: "Profile" },
  ],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  // Start every page at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-4">
        Skip to content
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link to="/" className="flex min-h-12 items-center rounded-lg">
          <Logo />
        </Link>
        {/* On phones the links are a bar at the bottom, close to the thumb */}
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-[1000] flex justify-around border-t border-line bg-card px-2 md:static md:ml-auto md:gap-2 md:border-0 md:bg-transparent"
        >
          {LINKS[user.role].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `flex min-h-14 items-center px-4 underline-offset-8 md:min-h-12 ${isActive ? "font-semibold underline decoration-2" : "text-muted hover:text-ink"}`
              }
            >
              {link.text}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="min-h-12 px-4 text-muted hover:text-ink">
          Log out
        </button>
      </header>

      <main id="main">{children}</main>
    </div>
  );
}
