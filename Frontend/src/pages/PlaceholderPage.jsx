
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const pageDetails = {
  "/events": {
    number: "01",
    eyebrow: "THE WORLD IS WAITING",
    title: "Something worth",
    highlight: "looking forward to.",
    description: "We're putting together your next great experience. Event discovery is coming in the next stage.",
  },
  "/dashboard": {
    number: "02",
    eyebrow: "YOUR EXPERIENCES",
    title: "Your plans,",
    highlight: "all in one place.",
    description: "Your tickets, upcoming experiences and booking history will live here.",
  },
  "/admin": {
    number: "03",
    eyebrow: "BEHIND THE SCENES",
    title: "Make it",
    highlight: "happen.",
    description: "The event management workspace will be available here.",
  },
};

export default function PlaceholderPage() {
  const location = useLocation();
  const page = pageDetails[location.pathname] || pageDetails["/events"];

  return (
    <section className="pulse-container flex min-h-[620px] items-center py-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="w-full"
      >
        <div className="mb-8 flex items-center gap-3">
          <span className="text-xs font-bold tracking-[0.2em] text-pulse-violet">
            {page.number} / PULSE
          </span>
          <span className="h-px w-12 bg-pulse-line" />
          <span className="text-[10px] font-bold tracking-[0.2em] text-pulse-muted">
            {page.eyebrow}
          </span>
        </div>

        <h1 className="display-font max-w-4xl text-5xl font-bold leading-[1.08] tracking-[-0.055em] text-pulse-ink sm:text-7xl lg:text-8xl">
          {page.title}
          <br />
          <span className="text-pulse-violet">{page.highlight}</span>
        </h1>

        <p className="mt-8 max-w-lg text-base leading-8 text-pulse-muted">
          {page.description}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-5">
          <Link
            to="/events"
            className="inline-flex items-center gap-3 bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-pulse-violet"
          >
            Explore PULSE
            <ArrowUpRight size={17} />
          </Link>

          <span className="text-xs font-semibold text-pulse-muted">
            MORE EXPERIENCES. MORE STORIES.
          </span>
        </div>

        <div className="mt-20 flex items-center gap-3 border-t border-pulse-line pt-6 text-xs font-medium text-pulse-muted">
          <ArrowLeft size={14} />
          YOUR NEXT EXPERIENCE STARTS HERE
        </div>
      </motion.div>
    </section>
  );
}
