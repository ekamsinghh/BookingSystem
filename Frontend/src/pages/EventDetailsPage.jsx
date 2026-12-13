
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Minus,
  Plus,
  Ticket,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import { getEventImage } from "../components/events/EventCard";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));

const formatTime = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function EventDetailsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [bookingComplete, setBookingComplete] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/events/${eventId}`, {
          signal: controller.signal,
        });

        const result = response.data?.data || response.data;
        const fetchedEvent = result?.event || result;

        if (!fetchedEvent?._id) {
          throw new Error("We couldn't find this event.");
        }

        setEvent(fetchedEvent);
      } catch (err) {
        if (err.name === "CanceledError") return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load this event. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => controller.abort();
  }, [eventId]);

  const availableSeats = event?.availableSeats ?? 0;
  const isSoldOut = availableSeats <= 0;
  const total = (event?.price || 0) * tickets;

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast("Please log in to book your tickets.");
      navigate("/login", {
        state: { from: location },
      });
      return;
    }

    if (tickets > availableSeats) {
      toast.error("Not enough seats are available.");
      return;
    }

    try {
      setBooking(true);

      await api.post(`/events/${eventId}/book`, {
        tickets,
      });

      setBookingComplete(true);
      toast.success("Your booking was successful!");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Booking failed. Please try again."
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <section className="pulse-container flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-pulse-line border-t-pulse-violet" />
          <p className="mt-5 text-sm font-medium text-pulse-muted">
            Finding the details...
          </p>
        </div>
      </section>
    );
  }

  if (error || !event) {
    return (
      <section className="pulse-container flex min-h-[65vh] flex-col items-center justify-center text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-pulse-violet">
          EVENT NOT FOUND
        </p>
        <h1 className="display-font mt-4 text-4xl font-bold text-pulse-ink">
          This experience seems to have moved.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-7 text-pulse-muted">
          {error || "We couldn't find the event you're looking for."}
        </p>
        <Link
          to="/events"
          className="mt-8 inline-flex items-center gap-2 bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-pulse-violet"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>
      </section>
    );
  }

  if (bookingComplete) {
    return (
      <section className="pulse-container flex min-h-[70vh] items-center justify-center py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl border border-pulse-line bg-pulse-white p-8 text-center sm:p-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pulse-lime">
            <CheckCircle2 size={30} className="text-pulse-ink" />
          </div>

          <p className="mt-8 text-xs font-bold tracking-[0.2em] text-pulse-violet">
            YOU'RE ON THE LIST
          </p>
          <h1 className="display-font mt-3 text-4xl font-bold tracking-tight text-pulse-ink">
            It's happening.
          </h1>
          <p className="mt-4 text-sm leading-7 text-pulse-muted">
            Your booking for {event.title} was successful.
            Head to your dashboard to view your booking details.
          </p>

          <div className="mt-8 border-y border-pulse-line py-5 text-left">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-pulse-muted">Event</span>
              <span className="text-right font-semibold text-pulse-ink">
                {event.title}
              </span>
            </div>
            <div className="mt-4 flex justify-between gap-4 text-sm">
              <span className="text-pulse-muted">Tickets</span>
              <span className="font-semibold text-pulse-ink">
                {tickets}
              </span>
            </div>
            <div className="mt-4 flex justify-between gap-4 text-sm">
              <span className="text-pulse-muted">Total paid</span>
              <span className="font-bold text-pulse-ink">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-pulse-violet"
          >
            View my bookings
            <ArrowUpRight size={17} />
          </Link>
          <Link
            to="/events"
            className="mt-5 inline-block text-sm font-semibold text-pulse-muted transition hover:text-pulse-ink"
          >
            Explore more events
          </Link>
        </motion.div>
      </section>
    );
  }

  return (
    <div className="pb-20">
      <section className="pulse-container pt-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-pulse-muted transition hover:text-pulse-ink"
        >
          <ArrowLeft size={16} />
          Back to discovery
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_0.65fr]"
        >
          <div>
            <div className="relative aspect-[16/10] overflow-hidden bg-pulse-line">
              <img
                src={getEventImage(event.category)}
                alt={event.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-5 left-5">
                <span className="bg-pulse-lime px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-pulse-ink">
                  {event.category}
                </span>
              </div>
            </div>

            <div className="mt-10">
              <p className="text-xs font-bold tracking-[0.2em] text-pulse-violet">
                THE EXPERIENCE
              </p>
              <h1 className="display-font mt-4 max-w-3xl text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-pulse-ink sm:text-6xl">
                {event.title}
              </h1>
              <p className="mt-6 max-w-2xl whitespace-pre-line text-base leading-8 text-pulse-muted">
                {event.description}
              </p>
            </div>

            <div className="mt-10 grid gap-6 border-y border-pulse-line py-7 sm:grid-cols-2">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-pulse-white">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-pulse-muted">
                    DATE
                  </p>
                  <p className="mt-1 text-sm font-bold text-pulse-ink">
                    {formatDate(event.startsAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-pulse-white">
                  <Clock3 size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-pulse-muted">
                    TIME
                  </p>
                  <p className="mt-1 text-sm font-bold text-pulse-ink">
                    {formatTime(event.startsAt)}
                    {event.endsAt && ` – ${formatTime(event.endsAt)}`}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-pulse-white">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-pulse-muted">
                    VENUE
                  </p>
                  <p className="mt-1 text-sm font-bold text-pulse-ink">
                    {event.venue}
                  </p>
                  <p className="mt-1 text-xs text-pulse-muted">
                    {event.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-pulse-white">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-pulse-muted">
                    AVAILABILITY
                  </p>
                  <p className="mt-1 text-sm font-bold text-pulse-ink">
                    {availableSeats} seats remaining
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="h-fit border border-pulse-line bg-pulse-white p-6 sm:p-8 lg:sticky lg:top-8">
            <p className="text-xs font-bold tracking-[0.2em] text-pulse-violet">
              MAKE IT YOURS
            </p>
            <h2 className="display-font mt-3 text-3xl font-bold tracking-tight text-pulse-ink">
              Get your tickets.
            </h2>

            <div className="mt-7 border-y border-pulse-line py-6">
              <p className="text-xs font-semibold text-pulse-muted">
                PRICE PER TICKET
              </p>
              <p className="display-font mt-2 text-4xl font-bold text-pulse-ink">
                {formatCurrency(event.price)}
              </p>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-pulse-ink">
                  Number of tickets
                </label>
                <span className="text-xs text-pulse-muted">
                  {availableSeats} available
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border border-pulse-line p-2">
                <button
                  type="button"
                  onClick={() => setTickets((current) => Math.max(1, current - 1))}
                  disabled={tickets <= 1}
                  className="flex h-10 w-10 items-center justify-center transition hover:bg-pulse-paper disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Decrease ticket quantity"
                >
                  <Minus size={17} />
                </button>

                <span className="text-lg font-bold tabular-nums text-pulse-ink">
                  {tickets}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setTickets((current) =>
                      Math.min(Math.min(10, availableSeats), current + 1)
                    )
                  }
                  disabled={tickets >= Math.min(10, availableSeats)}
                  className="flex h-10 w-10 items-center justify-center transition hover:bg-pulse-paper disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Increase ticket quantity"
                >
                  <Plus size={17} />
                </button>
              </div>
              <p className="mt-2 text-[11px] text-pulse-muted">
                Maximum 10 tickets per booking.
              </p>
            </div>

            <div className="mt-7 space-y-3 border-t border-pulse-line pt-6">
              <div className="flex justify-between text-sm">
                <span className="text-pulse-muted">
                  {tickets} × {formatCurrency(event.price)}
                </span>
                <span className="font-semibold text-pulse-ink">
                  {formatCurrency(total)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-pulse-ink">
                  Total
                </span>
                <span className="display-font text-2xl font-bold text-pulse-ink">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBooking}
              disabled={isSoldOut || booking}
              className="mt-7 flex w-full items-center justify-center gap-3 bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-pulse-violet disabled:cursor-not-allowed disabled:bg-pulse-muted"
            >
              {booking ? (
                "Processing..."
              ) : isSoldOut ? (
                "Sold out"
              ) : (
                <>
                  <Ticket size={17} />
                  {isAuthenticated ? "Confirm booking" : "Log in to book"}
                  <ArrowUpRight size={17} />
                </>
              )}
            </button>

            <p className="mt-4 text-center text-[11px] leading-5 text-pulse-muted">
              Your booking is subject to ticket availability at the time of confirmation.
            </p>
          </aside>
        </motion.div>
      </section>
    </div>
  );
}

export default EventDetailsPage;
