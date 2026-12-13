
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../common/Logo";

export default function Footer() {
  return (
    <footer className="bg-pulse-ink text-white">
      <div className="pulse-container py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo dark />
            <h2 className="display-font mt-8 max-w-sm text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Go where the
              <br />
              <span className="text-pulse-lime">feeling takes you.</span>
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-7 text-white/45">
              Discover events, meet your people and make ordinary days
              extraordinary.
            </p>
          </div>

          <div>
            <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
              Explore
            </p>
            <div className="flex flex-col items-start gap-4 text-sm text-white/70">
              <Link className="hover:text-pulse-lime" to="/events">Discover events</Link>
              <Link className="hover:text-pulse-lime" to="/events#categories">Categories</Link>
              <Link className="hover:text-pulse-lime" to="/dashboard">My bookings</Link>
            </div>
          </div>

          <div>
            <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
              Your PULSE
            </p>
            <div className="flex flex-col items-start gap-4 text-sm text-white/70">
              <Link className="hover:text-pulse-lime" to="/login">Sign in</Link>
              <Link className="hover:text-pulse-lime" to="/register">Create account</Link>
              <Link className="hover:text-pulse-lime" to="/admin">Admin</Link>
            </div>

            <div className="mt-8 flex gap-3">
              <a
  href="https://www.instagram.com/"
  target="_blank"
  rel="noreferrer"
  aria-label="Instagram"
  className="text-sm font-semibold transition-colors hover:text-pulse-lime"
>
  IG
                </a>

                <a
                href="https://twitter.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="text-sm font-semibold transition-colors hover:text-pulse-lime"
                >
                X
                </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-white/35 sm:flex-row">
          <p>© {new Date().getFullYear()} PULSE. All rights reserved.</p>
          <div className="flex items-center gap-2">
            MADE FOR THE MOMENTS THAT MATTER
            <ArrowUpRight size={13} className="text-pulse-lime" />
          </div>
        </div>
      </div>
    </footer>
  );
}
