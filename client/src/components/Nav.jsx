import { NavLink, useLocation } from "react-router-dom";

const LINKS = [
  { to: "/browse", label: "Street", pages: ["/browse", "/partners", "/signpost"] },
  { to: "/dashboard", label: "My kitchen", pages: ["/dashboard", "/sessions"] },
  { to: "/profile", label: "My house", pages: ["/profile"] },
];

// On phones it's a bar at the bottom. On bigger screens it's a street sign in the top corner.
function Nav() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 justify-around bg-enamel text-white sm:absolute sm:inset-x-auto sm:bottom-auto sm:top-5 sm:right-8 sm:h-18 sm:street-sign sm:px-8 sm:gap-2">
      {LINKS.map(({ to, label, pages }) => {
        const isHere = pages.some((page) => pathname.startsWith(page));
        return (
          <NavLink
            key={to}
            to={to}
            className={`grid place-items-center px-3 text-[17px] sm:text-lg hover:underline focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-cream sm:focus-visible:outline-offset-0 ${isHere ? "font-bold text-mustard" : "font-medium"}`}
          >
            {label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default Nav;
