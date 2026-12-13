
import { Link } from "react-router-dom";

export default function Logo({ dark = false, onClick }) {
  return (
    <Link
      to="/events"
      onClick={onClick}
      aria-label="PULSE home"
      className={`group inline-flex items-center gap-2 ${
        dark ? "text-white" : "text-pulse-ink"
      }`}
    >
      <span className="display-font text-[30px] font-bold leading-none tracking-[-2px]">
        PULSE<span className={dark ? "text-pulse-lime" : "text-pulse-violet"}>.</span>
      </span>
      <span
        className={`mt-1 hidden text-[9px] font-bold uppercase leading-tight tracking-[0.2em] sm:block ${
          dark ? "text-white/40" : "text-pulse-muted"
        }`}
      >
        Find your
        <br />
        frequency
      </span>
    </Link>
  );
}
