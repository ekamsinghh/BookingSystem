
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Logo from "../common/Logo";

const links = [
  { label: "Discover", to: "/events" },
  { label: "Categories", to: "/events#categories" },
  { label: "My bookings", to: "/dashboard" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="relative z-50 border-b border-pulse-line bg-pulse-paper">
      <div className="pulse-container">
        <div className="flex h-[82px] items-center justify-between">
          <Logo onClick={closeMenu} />

          <nav className="hidden items-center gap-9 md:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `pulse-link text-[13px] font-semibold ${
                    isActive ? "active text-pulse-ink" : "text-pulse-muted hover:text-pulse-ink"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <Link
              to="/login"
              className="text-[13px] font-semibold text-pulse-ink transition hover:text-pulse-violet"
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="group inline-flex items-center gap-3 bg-pulse-ink px-5 py-3 text-[12px] font-bold text-white transition hover:bg-pulse-violet"
            >
              Get started
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="pulse-focus flex h-10 w-10 items-center justify-center text-pulse-ink md:hidden"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-menu-enter border-t border-pulse-line py-6 md:hidden">
            <div className="flex flex-col gap-6">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className="text-base font-semibold text-pulse-ink"
                >
                  {link.label}
                </Link>
              ))}

              <div className="flex gap-3 border-t border-pulse-line pt-5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex-1 border border-pulse-line py-3 text-center text-sm font-semibold"
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="flex-1 bg-pulse-ink py-3 text-center text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
