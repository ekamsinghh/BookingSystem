
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  Clock3,
  MapPin,
  Ticket,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../lib/axios";
import { getEventImage } from "../lib/eventImages";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const isUpcoming = (booking) =>
  booking.event?.startsAt &&
  new Date(booking.event.startsAt) > new Date() &&
  booking.status === "confirmed";

function StatusBadge({ status }) {
  const normalized = status?.toLowerCase();

  const styles = {
    confirmed: "bg-pulse-lime text-pulse-ink",
    cancelled: "bg-red-100 text-red-700",
    completed: "bg-pulse-violet/10 text-pulse-violet",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
        styles[normalized] || "bg-pulse-paper text-pulse-muted"
      }`}
    >
      {normalized === "confirmed" ? (
        <CheckCircle2 size={12} />
      ) : normalized === "cancelled" ? (
        <XCircle size={12} />
      ) : (
        <Clock3 size={12} />
      )}
      {status || "Unknown"}
    </span>
  );
}

function BookingCard({ booking, onCancel, cancelling }) {
  const event = booking.event;
  const canCancel =
    booking.status?.toLowerCase() === "confirmed" &&
    event?.startsAt &&
    new Date(event.startsAt) > new Date();

  if (!event) return null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden border border-pulse-line bg-pulse-white"
    >
      <div className="grid sm:grid-cols-[220px_1fr]">
        <div className="relative min-h-[190px] bg-pulse-line sm:min-h-full">
          <img
            src={getEventImage(event.category)}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute left-4 top-4 bg-pulse-lime px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-pulse-ink">
            {event.category}
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-pulse-muted">
                {event.eventCode || "PULSE EXPERIENCE"}
              </p>
              <h3 className="display-font mt-2 text-2xl font-bold leading-tight text-pulse-ink">
                {event.title}
              </h3>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <CalendarDays
                size={17}
                className="mt-0.5 shrink-0 text-pulse-violet"
              />
              <div>
                <p className="text-xs font-semibold text-pulse-muted">
                  Event date
                </p>
                <p className="mt-1 text-sm font-bold text-pulse-ink">
                  {formatDate(event.startsAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin
                size={17}
                className="mt-0.5 shrink-0 text-pulse-violet"
              />
              <div>
                <p className="text-xs font-semibold text-pulse-muted">
                  Venue
                </p>
                <p className="mt-1 text-sm font-bold text-pulse-ink">
                  {event.venue}
                </p>
                <p className="text-xs text-pulse-muted">{event.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Ticket
                size={17}
                className="mt-0.5 shrink-0 text-pulse-violet"
              />
              <div>
                <p className="text-xs font-semibold text-pulse-muted">
                  Tickets booked
                </p>
                <p className="mt-1 text-sm font-bold text-pulse-ink">
                  {booking.ticketCount}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarClock
                size={17}
                className="mt-0.5 shrink-0 text-pulse-violet"
              />
              <div>
                <p className="text-xs font-semibold text-pulse-muted">
                  Booking date
                </p>
                <p className="mt-1 text-sm font-bold text-pulse-ink">
                  {formatDate(booking.bookingDate)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-pulse-line pt-5">
            <div>
              <p className="text-xs text-pulse-muted">Total amount</p>
              <p className="display-font mt-1 text-xl font-bold text-pulse-ink">
                {formatCurrency(booking.totalPrice)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/events/${event._id}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-pulse-ink transition hover:text-pulse-violet"
              >
                Event details <ArrowRight size={14} />
              </Link>

              {canCancel && (
                <button
                  type="button"
                  onClick={() => onCancel(booking)}
                  disabled={cancelling}
                  className="border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Cancel booking
                </button>
              )}
            </div>
          </div>

          <p className="mt-4 break-all text-[10px] text-pulse-muted">
            BOOKING REF: {booking._id}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

function StatCard({ label, value, description, icon: Icon, number }) {
  return (
    <div className="border border-pulse-line bg-pulse-white p-6">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-pulse-muted">
          {label}
        </span>
        <Icon size={19} className="text-pulse-violet" />
      </div>
      <p className="display-font mt-6 text-4xl font-bold tracking-tight text-pulse-ink">
        {value}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-xs font-bold text-pulse-violet">{number}</span>
        <span className="text-xs text-pulse-muted">{description}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = useCallback(async ({ showLoader = true } = {}) => {
  try {
    if (showLoader) setLoading(true);
    setError("");

    const response = await api.get("/bookings/my");
    const result = response.data?.data || response.data;

    setBookings(result?.bookings || []);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "We couldn't load your bookings. Please try again."
    );
  } finally {
    setLoading(false);
  }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadBookings = async () => {
      try {
        setError("");

        const response = await api.get("/bookings/my", {
          signal: controller.signal,
        });

        const result = response.data?.data || response.data;
        setBookings(result?.bookings || []);
      } catch (err) {
        if (err.name === "CanceledError" || err.name === "AbortError") {
          return;
        }

        setError(
          err.response?.data?.message ||
            "We couldn't load your bookings. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => controller.abort();
  }, []);

  const stats = useMemo(() => {
    const upcoming = bookings.filter(isUpcoming);
    const totalTickets = bookings
      .filter((booking) => booking.status?.toLowerCase() === "confirmed")
      .reduce((sum, booking) => sum + (booking.ticketCount || 0), 0);

    return {
      total: bookings.length,
      upcoming: upcoming.length,
      tickets: totalTickets,
    };
  }, [bookings]);
  const featuredBooking = useMemo(() => {
    return (
        bookings
        .filter(isUpcoming)
        .sort(
            (a, b) =>
            new Date(a.event.startsAt) - new Date(b.event.startsAt)
        )[0] || null
    );
    }, [bookings]);
  const filteredBookings = useMemo(() => {
    switch (filter) {
      case "upcoming":
        return bookings.filter(isUpcoming);
      case "cancelled":
        return bookings.filter(
          (booking) => booking.status?.toLowerCase() === "cancelled"
        );
      case "past":
        return bookings.filter(
          (booking) =>
            booking.event?.startsAt &&
            new Date(booking.event.startsAt) <= new Date()
        );
      default:
        return bookings;
    }
  }, [bookings, filter]);

  const handleCancel = async () => {
    if (!selectedBooking) return;

    try {
      setCancelling(true);

      await api.patch(
        `/bookings/${selectedBooking._id}/cancel`
      );

      toast.success("Your booking has been cancelled.");
      setSelectedBooking(null);
      await fetchBookings();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Unable to cancel this booking. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="pb-24">
      
        <section className="pulse-container pt-8">
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="relative isolate min-h-[440px] overflow-hidden bg-pulse-dark text-white"
        >
            {featuredBooking?.event && (
            <img
                src={getEventImage(featuredBooking.event.category)}
                alt={featuredBooking.event.title}
                className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35"
            />
            )}

            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-pulse-dark via-pulse-dark/90 to-pulse-dark/20" />

            <div className="absolute -right-12 -top-24 -z-10 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-4 -top-16 -z-10 h-64 w-64 rounded-full border border-white/10" />

            <div className="relative grid min-h-[440px] items-center gap-10 p-7 sm:p-12 lg:grid-cols-[1.2fr_0.8fr] lg:p-16">
            <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                <span className="h-2 w-2 animate-pulse rounded-full bg-pulse-lime" />
                <p className="text-[10px] font-bold tracking-[0.25em] text-pulse-lime">
                    YOUR PULSE / PERSONAL SPACE
                </p>
                </div>

                <h1 className="display-font mt-8 text-5xl font-bold leading-[0.98] tracking-[-0.06em] sm:text-7xl lg:text-[5.5rem]">
                Life happens
                <br />
                <span className="text-pulse-lime">out there.</span>
                </h1>

                <p className="mt-7 max-w-md text-sm leading-7 text-white/65 sm:text-base">
                Your next great experience is waiting. Keep your plans close,
                discover something unexpected, and make every moment count.
                </p>

                <Link
                to="/events"
                className="mt-9 inline-flex items-center gap-4 bg-pulse-lime px-7 py-4 text-xs font-bold uppercase tracking-wider text-pulse-ink transition hover:bg-white"
                >
                Discover what's next
                <ArrowRight size={16} />
                </Link>
            </div>

            <div className="relative">
                {featuredBooking?.event ? (
                <div className="relative border border-white/20 bg-white/10 p-6 backdrop-blur-sm sm:p-8">
                    <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-pulse-lime">
                        YOUR NEXT EXPERIENCE
                    </span>
                    <span className="bg-pulse-lime px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-pulse-ink">
                        CONFIRMED
                    </span>
                    </div>

                    <p className="display-font mt-8 text-3xl font-bold leading-tight sm:text-4xl">
                    {featuredBooking.event.title}
                    </p>

                    <div className="mt-7 space-y-4 border-t border-white/20 pt-6">
                    <div className="flex items-center gap-3 text-sm text-white/75">
                        <CalendarDays size={17} className="text-pulse-lime" />
                        {formatDate(featuredBooking.event.startsAt)}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-white/75">
                        <MapPin size={17} className="text-pulse-lime" />
                        {featuredBooking.event.venue},{" "}
                        {featuredBooking.event.location}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-white/75">
                        <Ticket size={17} className="text-pulse-lime" />
                        {featuredBooking.ticketCount}{" "}
                        {featuredBooking.ticketCount === 1 ? "ticket" : "tickets"} booked
                    </div>
                    </div>

                    <Link
                    to={`/events/${featuredBooking.event._id}`}
                    className="mt-8 flex items-center justify-between border-t border-white/20 pt-5 text-xs font-bold uppercase tracking-wider text-white transition hover:text-pulse-lime"
                    >
                    View your experience
                    <ArrowRight size={17} />
                    </Link>
                </div>
                ) : (
                <div className="border border-white/20 bg-white/10 p-8 backdrop-blur-sm">
                    <p className="text-[10px] font-bold tracking-[0.2em] text-pulse-lime">
                    THE WORLD IS WAITING
                    </p>
                    <p className="display-font mt-6 text-4xl font-bold leading-tight">
                    Your next story hasn't been written yet.
                    </p>
                    <p className="mt-5 text-sm leading-7 text-white/60">
                    Find an event that gets you excited and make a new memory.
                    </p>
                    <Link
                    to="/events"
                    className="mt-8 inline-flex items-center gap-3 text-sm font-bold text-pulse-lime hover:text-white"
                    >
                    Find your next experience <ArrowRight size={16} />
                    </Link>
                </div>
                )}
            </div>
            </div>

            <div className="absolute bottom-0 left-0 h-1 w-full bg-white/10">
            <div className="h-full w-1/3 bg-pulse-lime" />
            </div>
        </motion.div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <StatCard
            label="Total bookings"
            value={stats.total}
            description="All your reservations"
            icon={Ticket}
            number="01"
            />
            <StatCard
            label="Upcoming events"
            value={stats.upcoming}
            description="Experiences ahead"
            icon={CalendarDays}
            number="02"
            />
            <StatCard
            label="Tickets booked"
            value={stats.tickets}
            description="Confirmed tickets"
            icon={CheckCircle2}
            number="03"
            />
        </div>
        </section>


      <section className="pulse-container mt-20">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-pulse-line pb-6">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-pulse-violet">
              YOUR ACTIVITY
            </p>
            <h2 className="display-font mt-3 text-4xl font-bold tracking-tight text-pulse-ink">
              My bookings<span className="text-pulse-violet">.</span>
            </h2>
          </div>

          <span className="text-xs font-semibold text-pulse-muted">
            {bookings.length} {bookings.length === 1 ? "BOOKING" : "BOOKINGS"}
          </span>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {[
            { value: "all", label: "All bookings" },
            { value: "upcoming", label: "Upcoming" },
            { value: "past", label: "Past events" },
            { value: "cancelled", label: "Cancelled" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`px-5 py-3 text-xs font-bold transition ${
                filter === item.value
                  ? "bg-pulse-ink text-white"
                  : "border border-pulse-line bg-pulse-white text-pulse-muted hover:border-pulse-ink hover:text-pulse-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-pulse-line border-t-pulse-violet" />
            <p className="mt-5 text-sm text-pulse-muted">
              Gathering your experiences...
            </p>
          </div>
        ) : error ? (
          <div className="mt-10 border border-red-200 bg-red-50 p-8">
            <p className="font-bold text-red-700">{error}</p>
            <button
              type="button"
              onClick={fetchBookings}
              className="mt-5 text-sm font-bold text-pulse-ink underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="mt-8 space-y-6">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={setSelectedBooking}
                cancelling={cancelling}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-pulse-line bg-pulse-white px-6 py-16 text-center sm:px-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pulse-paper">
              <Ticket size={27} className="text-pulse-violet" />
            </div>
            <h3 className="display-font mt-7 text-3xl font-bold text-pulse-ink">
              {bookings.length === 0
                ? "Your next story starts here."
                : "Nothing to show here yet."}
            </h3>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-pulse-muted">
              {bookings.length === 0
                ? "You haven't booked any experiences yet. Find something exciting and make a plan."
                : "There are no bookings in this category right now. Explore your other bookings or discover something new."}
            </p>
            <Link
              to="/events"
              className="mt-8 inline-flex items-center gap-3 bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-pulse-violet"
            >
              Explore events <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>

      {selectedBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-pulse-ink/60 p-4"
          onClick={() => !cancelling && setSelectedBooking(null)}
        >
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md bg-pulse-white p-7 sm:p-9"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center bg-red-100 text-red-600">
                <XCircle size={23} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                disabled={cancelling}
                className="text-pulse-muted transition hover:text-pulse-ink"
                aria-label="Close confirmation"
              >
                <X size={21} />
              </button>
            </div>

            <p className="mt-7 text-xs font-bold tracking-[0.2em] text-red-600">
              CANCELLATION REQUEST
            </p>
            <h3 className="display-font mt-3 text-3xl font-bold text-pulse-ink">
              Are you sure?
            </h3>
            <p className="mt-4 text-sm leading-7 text-pulse-muted">
              You're about to cancel your booking for{" "}
              <strong className="text-pulse-ink">
                {selectedBooking.event?.title}
              </strong>
              . This action may not be reversible.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelling}
                className="flex-1 bg-red-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Yes, cancel booking"}
              </button>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                disabled={cancelling}
                className="flex-1 border border-pulse-line px-5 py-4 text-sm font-bold text-pulse-ink transition hover:bg-pulse-paper disabled:opacity-50"
              >
                Keep booking
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
