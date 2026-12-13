
import { useState } from "react";
import { Link, NavLink } from "react-router";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "TG Members", path: "/members" },
    { name: "TGL Tournaments", path: "/tgl" },
    { name: "Stats", path: "/stats" },
  ];

  const linkStyle = ({ isActive }) =>
    `text-sm font-semibold transition duration-200 ${
      isActive
        ? "text-red-500"
        : "text-gray-300 hover:text-red-500"
    }`;

  return (
    <nav className="fixed left-0 top-0 z-50 w-full border-b border-red-900/40 bg-black/95 text-white shadow-lg shadow-black/20 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="whitespace-nowrap text-xl font-black tracking-wider sm:text-2xl"
        >
          TOTAL <span className="text-red-500">GAMING</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 md:flex lg:gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkStyle}
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-900/50 text-2xl transition hover:bg-red-950 md:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        id="mobile-navigation"
        className={`overflow-hidden border-t border-red-900/40 bg-black transition-all duration-300 md:hidden ${
          menuOpen
            ? "max-h-80 opacity-100"
            : "max-h-0 border-t-0 opacity-0"
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="flex flex-col gap-1 px-5 py-3 sm:px-6">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={() => setMenuOpen(false)}
              tabIndex={menuOpen ? 0 : -1}
              className={({ isActive }) =>
                `rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-red-950/50 text-red-500"
                    : "text-gray-300 hover:bg-red-950/30 hover:text-red-500"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
