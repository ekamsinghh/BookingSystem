
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, CalendarDays, Ticket } from "lucide-react";

const categoryImages = {
  Music: "photo-1501386761578-eac5c94b800a",
  Technology: "photo-1516321318423-f06f85e504b3",
  Comedy: "photo-1585699324551-f6c309eedeca",
  Sports: "photo-1461896836934-ffe607ba8211",
  Art: "photo-1531058020387-3be344556be6",
  Business: "photo-1556761175-b413da4baf72",
  default: "photo-1492684223066-81342ee5ff30",
};

export function getEventImage(category) {
  const imageId = categoryImages[category] || categoryImages.default;
  return `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=1200&q=90`;
}

function formatEventDate(date) {
  if (!date) return "Date to be announced";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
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

export default function EventCard({ event }) {
  const soldOut = Number(event.availableSeats) <= 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-pulse-line bg-pulse-white transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial">
      <Link to={`/events/${event._id}`} className="block">
        <div className="relative aspect-[1.35/1] overflow-hidden bg-pulse-line">
          <img
            src={getEventImage(event.category)}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

          <span className="absolute left-4 top-4 rounded-full bg-pulse-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-pulse-ink">
            {event.category || "Event"}
          </span>

          <span className="absolute bottom-4 left-4 font-display text-sm font-semibold text-white">
            {event.eventCode || "PULSE EVENT"}
          </span>

          {soldOut && (
            <span className="absolute right-4 top-4 rounded-full bg-black/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Sold out
            </span>
          )}
        </div>

        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-pulse-muted">
              <CalendarDays className="mr-1.5 inline h-3.5 w-3.5" />
              {formatEventDate(event.startsAt)}
            </span>
            <span className="font-display text-sm font-bold text-pulse-ink">
              {formatPrice(event.price)}
            </span>
          </div>

          <h3 className="display-font line-clamp-2 min-h-[3.5rem] text-xl font-bold leading-tight tracking-tight text-pulse-ink transition-colors group-hover:text-pulse-violet">
            {event.title}
          </h3>

          <div className="mt-4 flex items-center justify-between border-t border-pulse-line pt-4">
            <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-pulse-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {event.venue || event.location || "Location to be announced"}
            </span>

            <ArrowUpRight className="h-5 w-5 shrink-0 text-pulse-ink transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-pulse-muted">
            <Ticket className="h-3.5 w-3.5" />
            {soldOut
              ? "No tickets available"
              : `${event.availableSeats} tickets left`}
          </div>
        </div>
      </Link>
    </article>
  );
}
