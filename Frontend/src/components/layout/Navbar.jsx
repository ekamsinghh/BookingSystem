
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Menu,
  X,
  UserRound,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import toast from "react-hot-toast";

import Logo from "../common/Logo";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = ["admin", "ADMIN"].includes(user?.role);

  const navLinks = [
    { label: "Discover", to: "/events" },
    { label: "Categories", to: "/events#categories" },
    ...(isAuthenticated
      ? [{ label: "My bookings", to: "/dashboard" }]
      : []),
  ];

  function handleLogout() {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    toast.success("You have been signed out.");
    navigate("/events");
  }

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive
        ? "text-pulse-ink"
        : "text-pulse-muted hover:text-pulse-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-pulse-line bg-pulse-paper/95 backdrop-blur-md">
      <div className="pulse-container flex h-[76px] items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={linkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-pulse-ink transition-colors hover:text-pulse-violet"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-pulse-ink px-5 py-3 text-xs font-bold text-white transition-all hover:bg-pulse-violet"
              >
                Get started
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((value) => !value)}
                className="flex items-center gap-3 rounded-full border border-pulse-line bg-pulse-white px-3 py-2 transition-colors hover:border-pulse-violet"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pulse-lime text-xs font-black text-pulse-ink">
                  {(user?.name || user?.fullName || user?.email || "U")
                    .charAt(0)
                    .toUpperCase()}
                </span>
                <span className="max-w-28 truncate text-xs font-bold text-pulse-ink">
                  {user?.name || user?.fullName || "My account"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 w-52 overflow-hidden rounded-xl border border-pulse-line bg-pulse-white p-2 shadow-editorial">
                  <Link
                    to="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-pulse-ink hover:bg-pulse-paper"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    My dashboard
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-pulse-ink hover:bg-pulse-paper"
                    >
                      <UserRound className="h-4 w-4" />
                      Admin panel
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="rounded-full border border-pulse-line p-2 text-pulse-ink md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-menu-enter border-t border-pulse-line bg-pulse-paper px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-pulse-ink"
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-pulse-ink"
                >
                  My dashboard
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-semibold text-pulse-ink"
                  >
                    Admin panel
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-left text-sm font-semibold text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <div className="flex gap-3 border-t border-pulse-line pt-5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-pulse-ink py-3 text-center text-sm font-bold"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-pulse-ink py-3 text-center text-sm font-bold text-white"
                >
                  Get started
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
