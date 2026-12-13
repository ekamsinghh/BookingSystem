
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Search,
  Sparkles,
  Ticket,
  SlidersHorizontal,
  CalendarDays,
  MapPin,
} from "lucide-react";

import api from "../lib/axios";
import { getEventImage } from "../lib/eventImages";
import EventCard from "../components/events/EventCard";
import Loader from "../components/ui/Loader";

const categories = [
  "All",
  "Music",
  "Technology",
  "Comedy",
  "Sports",
  "Art",
  "Business",
];

const categoryDetails = [
  {
    name: "Music",
    number: "01",
    description: "Live loud.",
    color: "bg-[#E9D9FF]",
  },
  {
    name: "Technology",
    number: "02",
    description: "Think ahead.",
    color: "bg-[#DCE8FF]",
  },
  {
    name: "Comedy",
    number: "03",
    description: "Laugh more.",
    color: "bg-[#FFE4D5]",
  },
  {
    name: "Sports",
    number: "04",
    description: "Feel the rush.",
    color: "bg-[#DDF0D2]",
  },
];

function formatEventDate(date) {
  if (!date) return "Date to be announced";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatPrice(price) {
  return Number(price) === 0
    ? "Free"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(price);
}

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("date");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const shouldReduceMotion = useReducedMotion();

  const reveal = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.6, ease: "easeOut" },
      };

  const limit = 8;

  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setError("");
        setLoading(page === 1);
        setLoadingMore(page > 1);

        const params = {
          page,
          limit,
          sort,
        };

        if (search.trim()) params.search = search.trim();
        if (category !== "All") params.category = category;

        const response = await api.get("/events/search", {
          params,
          signal: controller.signal,
        });

        const result = response.data?.data || response.data;
        const fetchedEvents = result?.events || [];

        setEvents((previous) =>
          page === 1 ? fetchedEvents : [...previous, ...fetchedEvents]
        );

        setPagination(result?.pagination || null);
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.name !== "AbortError"
        ) {
          setError(
            err.response?.data?.message ||
              "We couldn't load events right now. Please try again."
          );
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    }, search.trim() ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, sort, page, retryCount]);

  function updateCategory(value) {
    setCategory(value);
    setPage(1);
  }

  function updateSort(value) {
    setSort(value);
    setPage(1);
  }

  // The first result gets the featured-event spotlight.
  const featuredEvent = events[0];
  const listingEvents = events;
  return (
    <div className="overflow-hidden bg-pulse-paper text-pulse-ink">

      {/* HERO */}
      <section className="relative pb-16 pt-12 sm:pb-24 sm:pt-20">
        <div className="pulse-container">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">

            <motion.div {...reveal} className="relative z-10">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-pulse-line px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-pulse-muted">
                <span className="h-2 w-2 rounded-full bg-pulse-violet" />
                Your next experience starts here
              </div>

              <h1 className="display-font max-w-3xl text-[clamp(3.5rem,8vw,7.5rem)] font-bold leading-[0.88] tracking-[-0.075em]">
                Find your
                <br />
                <span className="relative inline-block">
                  frequency
                  <span className="absolute -bottom-1 left-0 -z-0 h-3 w-full -rotate-2 bg-pulse-lime sm:h-5" />
                </span>
                <span className="text-pulse-violet">.</span>
              </h1>

              <p className="mt-8 max-w-lg text-base leading-7 text-pulse-muted sm:text-lg">
                From front-row moments to unexpected discoveries. Find the
                events worth showing up for.
              </p>

              <a
                href="#discover"
                className="mt-9 inline-flex items-center gap-3 rounded-full bg-pulse-ink px-6 py-4 text-sm font-semibold text-white transition-all hover:bg-pulse-violet"
              >
                Explore events
                <ArrowDownRight className="h-4 w-4" />
              </a>

              <div className="mt-12 flex items-center gap-8 border-t border-pulse-line pt-6">
                {["Find", "Book", "Experience"].map((step, index) => (
                  <div key={step} className="flex items-center gap-8">
                    <div>
                      <p className="display-font text-2xl font-bold">
                        0{index + 1}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-pulse-muted">
                        {step}
                      </p>
                    </div>

                    {index !== 2 && (
                      <div className="h-9 w-px bg-pulse-line" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              {...reveal}
              transition={
                shouldReduceMotion
                  ? {}
                  : { duration: 0.8, delay: 0.15, ease: "easeOut" }
              }
              className="relative mx-auto w-full max-w-xl lg:ml-auto"
            >
              <div className="absolute -right-5 -top-5 z-10 flex h-24 w-24 rotate-12 flex-col items-center justify-center rounded-full bg-pulse-lime text-center sm:-right-7 sm:-top-7">
                <Sparkles className="mb-1 h-5 w-5" />
                <span className="text-[9px] font-black uppercase leading-tight tracking-wider">
                  Make
                  <br />
                  memories
                </span>
              </div>

              <div className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] bg-[#24212A]">
                <img
                  src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=90"
                  alt="Crowd enjoying a live music event"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-7 text-white sm:p-9">
                  <span className="mb-3 inline-block rounded-full bg-pulse-lime px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-pulse-ink">
                    The PULSE experience
                  </span>

                  <h2 className="display-font max-w-sm text-4xl font-bold leading-[0.95] tracking-tight sm:text-5xl">
                    Don't just hear about it.
                    <br />
                    Be there.
                  </h2>

                  <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
                    Discover the moments everyone's going to talk about.
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-pulse-line bg-pulse-white p-4 shadow-editorial sm:block">
                <p className="text-[9px] font-bold uppercase tracking-widest text-pulse-muted">
                  Your plans
                </p>
                <p className="display-font mt-1 text-lg font-bold">
                  Start here <ArrowUpRight className="inline h-4 w-4" />
                </p>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* DARK CATEGORY SECTION */}
      <section
        id="categories"
        className="relative overflow-hidden bg-pulse-dark py-16 text-white sm:py-24"
      >
        <div className="pulse-container relative z-10">

          <motion.div
            {...reveal}
            className="mb-10 flex flex-wrap items-end justify-between gap-5"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-pulse-lime">
                Find your scene / 01—04
              </p>

              <h2 className="display-font mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-6xl">
                What moves you?
                <span className="text-pulse-lime">.</span>
              </h2>
            </div>

            <a
              href="#discover"
              className="text-sm font-semibold text-white/60 transition-colors hover:text-pulse-lime"
            >
              Explore everything
              <ArrowRight className="ml-1 inline h-4 w-4" />
            </a>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {categoryDetails.map((item, index) => (
              <motion.button
                key={item.name}
                {...reveal}
                transition={
                  shouldReduceMotion
                    ? {}
                    : {
                        duration: 0.5,
                        delay: index * 0.09,
                        ease: "easeOut",
                      }
                }
                onClick={() => {
                  updateCategory(item.name);
                  document.getElementById("discover")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className={`${item.color} group relative min-h-40 overflow-hidden rounded-2xl p-5 text-left text-pulse-ink transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl sm:min-h-52 sm:p-7`}
              >
                <span className="text-[10px] font-bold tracking-widest text-black/45">
                  {item.number}
                </span>

                <span className="absolute right-5 top-5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
                  <ArrowUpRight className="h-5 w-5" />
                </span>

                <span className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7">
                  <span className="display-font block text-2xl font-bold tracking-tight sm:text-3xl">
                    {item.name}
                  </span>

                  <span className="mt-1 block text-xs text-black/55">
                    {item.description}
                  </span>
                </span>

                <span className="absolute -bottom-10 -right-7 h-28 w-28 rounded-full border-[18px] border-black/5 transition-transform duration-500 group-hover:scale-125" />
              </motion.button>
            ))}
          </div>

        </div>

        <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-96 rounded-full border border-white/[0.06]" />
      </section>

      {/* FEATURED EVENT SPOTLIGHT */}
      {!loading && !error && featuredEvent && (
        <section className="bg-[#E9E5DC] py-16 sm:py-24">
          <div className="pulse-container">

            <motion.div {...reveal}>
              <div className="mb-8 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-violet">
                    Worth the spotlight
                  </p>
                  <h2 className="display-font mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                    One to look forward to.
                  </h2>
                </div>

                <span className="hidden rounded-full border border-pulse-ink/15 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-pulse-ink/60 sm:inline-block">
                  PULSE PICK
                </span>
              </div>

              <Link
                to={`/events/${featuredEvent._id}`}
                className="group grid overflow-hidden rounded-[1.75rem] bg-pulse-dark text-white shadow-editorial transition-shadow hover:shadow-2xl lg:grid-cols-[1.15fr_0.85fr]"
              >
                <div className="relative min-h-[280px] overflow-hidden sm:min-h-[400px]">
                  <img
                    src={getEventImage(featuredEvent.category)}
                    alt={featuredEvent.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  <span className="absolute left-6 top-6 rounded-full bg-pulse-lime px-4 py-2 text-[9px] font-black uppercase tracking-widest text-pulse-ink">
                    Featured experience
                  </span>

                  <span className="absolute bottom-6 left-6 text-xs font-semibold uppercase tracking-widest text-white/80">
                    {featuredEvent.eventCode || "PULSE EVENT"}
                  </span>
                </div>

                <div className="flex flex-col justify-between p-7 sm:p-10 lg:p-12">
                  <div>
                    <div className="mb-6 flex items-center gap-3">
                      <span className="rounded-full border border-white/20 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-pulse-lime">
                        {featuredEvent.category || "Event"}
                      </span>

                      {Number(featuredEvent.availableSeats) <= 0 && (
                        <span className="text-[9px] font-bold uppercase tracking-widest text-red-300">
                          Sold out
                        </span>
                      )}
                    </div>

                    <h3 className="display-font text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
                      {featuredEvent.title}
                    </h3>

                    <div className="mt-8 space-y-4 text-sm text-white/65">
                      <p className="flex items-center gap-3">
                        <CalendarDays className="h-4 w-4 shrink-0 text-pulse-lime" />
                        {formatEventDate(featuredEvent.startsAt)}
                      </p>

                      <p className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 shrink-0 text-pulse-lime" />
                        {featuredEvent.venue ||
                          featuredEvent.location ||
                          "Location to be announced"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-12 flex items-end justify-between border-t border-white/15 pt-6">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-white/45">
                        Starting from
                      </p>
                      <p className="display-font mt-1 text-2xl font-bold text-pulse-lime">
                        {formatPrice(featuredEvent.price)}
                      </p>
                    </div>

                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pulse-lime text-pulse-ink transition-transform duration-300 group-hover:rotate-45">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>

          </div>
        </section>
      )}

      {/* EVENT DISCOVERY */}
      <section id="discover" className="bg-pulse-paper py-16 sm:py-24">
        <div className="pulse-container">

          <motion.div
            {...reveal}
            className="mb-9 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-violet">
                The good stuff / Discover
              </p>

              <h2 className="display-font mt-2 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
                Events worth showing up for
                <span className="text-pulse-violet">.</span>
              </h2>

              <p className="mt-3 text-sm text-pulse-muted">
                Find something exciting happening near you.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-pulse-muted">
              <span className="h-2 w-2 rounded-full bg-pulse-lime" />
              Live event listings
            </div>
          </motion.div>

          {/* SEARCH AND FILTERS */}
          <motion.div
            {...reveal}
            className="mb-7 rounded-2xl border border-pulse-line bg-pulse-white p-3 sm:p-4"
          >
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-pulse-muted" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search events, venues, experiences..."
                  className="w-full rounded-xl border border-transparent bg-pulse-paper py-4 pl-12 pr-4 text-sm text-pulse-ink outline-none transition focus:border-pulse-violet"
                />
              </div>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="ml-1 h-4 w-4 text-pulse-muted" />

                <select
                  value={sort}
                  onChange={(event) => updateSort(event.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-pulse-line bg-pulse-paper px-3 py-4 text-sm font-medium text-pulse-ink outline-none focus:border-pulse-violet sm:min-w-44"
                >
                  <option value="date">Date: earliest first</option>
                  <option value="-date">Date: latest first</option>
                  <option value="price">Price: low to high</option>
                  <option value="-price">Price: high to low</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => updateCategory(item)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    category === item
                      ? "bg-pulse-ink text-white"
                      : "bg-pulse-paper text-pulse-muted hover:bg-pulse-line hover:text-pulse-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </motion.div>

          {/* EVENTS */}
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
              <p className="font-semibold text-red-800">{error}</p>

              <button
                onClick={() => setRetryCount((count) => count + 1)}
                className="mt-4 text-sm font-bold text-red-800 underline"
              >
                Try again
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-pulse-line bg-pulse-white px-6 py-16 text-center">
              <Ticket className="mx-auto h-9 w-9 text-pulse-muted" />

              <h3 className="display-font mt-4 text-2xl font-bold">
                Nothing on the calendar. Yet.
              </h3>

              <p className="mt-2 text-sm text-pulse-muted">
                Try another search or category to find your next experience.
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setSort("date");
                  setPage(1);
                }}
                className="mt-6 rounded-full bg-pulse-ink px-5 py-3 text-xs font-bold text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between">
                <p className="text-xs text-pulse-muted">
                  Showing{" "}
                  <span className="font-bold text-pulse-ink">
                    {events.length}
                  </span>
                  {pagination?.total ? ` of ${pagination.total}` : ""} events
                </p>

                {category !== "All" && (
                  <button
                    onClick={() => updateCategory("All")}
                    className="text-xs font-semibold text-pulse-violet"
                  >
                    Clear category
                  </button>
                )}
              </div>

              {listingEvents.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {listingEvents.map((event, index) => (
                    <motion.div
                      key={event._id}
                      {...reveal}
                      transition={
                        shouldReduceMotion
                          ? {}
                          : {
                              duration: 0.45,
                              delay: (index % 4) * 0.07,
                              ease: "easeOut",
                            }
                      }
                    >
                      <EventCard event={event} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-pulse-line bg-pulse-white px-5 py-8 text-center text-sm text-pulse-muted">
                  Your featured event is the only result in this selection.
                </p>
              )}

              {pagination && page < pagination.totalPages && (
                <div className="mt-12 text-center">
                  <button
                    onClick={() => setPage((current) => current + 1)}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-3 rounded-full border border-pulse-ink px-7 py-4 text-sm font-bold text-pulse-ink transition-colors hover:bg-pulse-ink hover:text-white disabled:opacity-50"
                  >
                    {loadingMore ? "Loading..." : "Load more events"}
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative overflow-hidden bg-pulse-ink py-16 text-white sm:py-24">
        <div className="pulse-container relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <motion.div {...reveal}>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-lime">
              Make it happen
            </p>

            <h2 className="display-font mt-3 max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Your next favourite memory is out there.
            </h2>
          </motion.div>

          <motion.div {...reveal}>
            <Link
              to="/register"
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-pulse-lime px-7 py-4 text-sm font-bold text-pulse-ink transition-transform hover:scale-105"
            >
              Join PULSE
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute -right-20 -top-40 h-96 w-96 rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-64 left-1/3 h-[30rem] w-[30rem] rounded-full border border-white/[0.07]" />
      </section>

    </div>
  );
}

export default EventsPage;
