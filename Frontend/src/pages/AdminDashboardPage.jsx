
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Search,
  Ticket,
  Trash2,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { formatCurrency, formatDate } from "../lib/utils";
import { getEventImage } from "../components/events/EventCard";
import Button from "../components/ui/Button";

const PAGE_SIZE = 10;

const categories = [
  "music",
  "technology",
  "comedy",
  "sports",
  "art",
  "business",
  "other",
];

const emptyForm = {
  eventCode: "",
  title: "",
  description: "",
  category: "technology",
  venue: "",
  location: "",
  startsAt: "",
  endsAt: "",
  price: "",
  totalSeats: "",
};

function getPayload(response) {
  return response?.data?.data ?? response?.data ?? {};
}

function toLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function getEventStatus(event) {
  if (event.isArchived) return "Archived";
  if (Number(event.availableSeats) <= 0) return "Sold out";
  if (new Date(event.endsAt) < new Date()) return "Completed";
  return "Live";
}

function StatusPill({ status }) {
  const styles = {
    Live: "bg-lime-100 text-lime-800",
    Archived: "bg-stone-200 text-stone-600",
    "Sold out": "bg-rose-100 text-rose-700",
    Completed: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
        styles[status] || styles.Completed
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({ label, value, detail, icon: Icon, dark = false }) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        dark
          ? "border-pulse-ink bg-pulse-ink text-white"
          : "border-pulse-line bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className={`text-xs font-medium ${
              dark ? "text-white/55" : "text-pulse-muted"
            }`}
          >
            {label}
          </p>
          <p className="mt-3 font-display text-3xl font-bold tracking-tight">
            {value}
          </p>
        </div>

        <span
          className={`grid h-10 w-10 place-items-center rounded-xl ${
            dark ? "bg-pulse-lime text-pulse-ink" : "bg-pulse-paper text-pulse-ink"
          }`}
        >
          <Icon size={18} />
        </span>
      </div>
      <p
        className={`mt-3 text-xs ${
          dark ? "text-white/45" : "text-pulse-muted"
        }`}
      >
        {detail}
      </p>
    </div>
  );
}

function Modal({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-pulse-ink/65 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`my-auto w-full ${
          wide ? "max-w-2xl" : "max-w-lg"
        } overflow-hidden rounded-3xl bg-pulse-paper shadow-2xl`}
      >
        <div className="flex items-start justify-between border-b border-pulse-line px-6 py-5 sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-pulse-ink">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-pulse-muted">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-pulse-line transition hover:bg-white"
            aria-label="Close dialog"
          >
            <X size={17} />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-6 py-6 sm:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required = true, placeholder, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-pulse-muted">
        {label}
      </span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-pulse-line bg-white px-4 py-3 text-sm text-pulse-ink outline-none transition placeholder:text-stone-400 focus:border-pulse-ink focus:ring-2 focus:ring-pulse-ink/5"
        {...props}
      />
    </label>
  );
}

function EventForm({ initialValues, editing, onSubmit, submitting, onCancel }) {
  const [form, setForm] = useState(initialValues || emptyForm);

  useEffect(() => {
    setForm(initialValues || emptyForm);
  }, [initialValues]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const startsAt = new Date(form.startsAt);
    const endsAt = new Date(form.endsAt);

    if (
      !editing &&
      startsAt.getTime() <= Date.now()
    ) {
      toast.error("The event must be scheduled in the future.");
      return;
    }

    if (
      Number.isNaN(startsAt.getTime()) ||
      Number.isNaN(endsAt.getTime()) ||
      endsAt <= startsAt
    ) {
      toast.error("The event end time must be after its start time.");
      return;
    }

    if (Number(form.price) < 0 || !Number.isFinite(Number(form.price))) {
      toast.error("Enter a valid ticket price.");
      return;
    }

    if (!editing && (!Number.isInteger(Number(form.totalSeats)) || Number(form.totalSeats) < 1)) {
      toast.error("Total seats must be a whole number greater than zero.");
      return;
    }

    const payload = {
      eventCode: form.eventCode.trim().toUpperCase(),
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      venue: form.venue.trim(),
      location: form.location.trim(),
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      price: Number(form.price),
    };

    if (!editing) {
      payload.totalSeats = Number(form.totalSeats);
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Event code"
          name="eventCode"
          value={form.eventCode}
          onChange={updateField}
          placeholder="TECH-CONF-2027"
        />
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-pulse-muted">
            Category
          </span>
          <select
            name="category"
            value={form.category}
            onChange={updateField}
            required
            className="w-full rounded-xl border border-pulse-line bg-white px-4 py-3 text-sm capitalize outline-none focus:border-pulse-ink"
          >
            {[...new Set([...categories, form.category])].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Field
        label="Event title"
        name="title"
        value={form.title}
        onChange={updateField}
        placeholder="The Future of Technology"
      />

      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-pulse-muted">
          Description
        </span>
        <textarea
          name="description"
          value={form.description}
          onChange={updateField}
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          placeholder="Tell attendees what makes this event worth experiencing..."
          className="w-full resize-y rounded-xl border border-pulse-line bg-white px-4 py-3 text-sm outline-none focus:border-pulse-ink"
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Venue"
          name="venue"
          value={form.venue}
          onChange={updateField}
          placeholder="Convention Centre"
        />
        <Field
          label="City / Location"
          name="location"
          value={form.location}
          onChange={updateField}
          placeholder="Bangalore"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Starts at"
          name="startsAt"
          type="datetime-local"
          value={form.startsAt}
          onChange={updateField}
        />
        <Field
          label="Ends at"
          name="endsAt"
          type="datetime-local"
          value={form.endsAt}
          onChange={updateField}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Ticket price (₹)"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={updateField}
          placeholder="799"
        />

        {!editing ? (
          <Field
            label="Total seats"
            name="totalSeats"
            type="number"
            min="1"
            step="1"
            value={form.totalSeats}
            onChange={updateField}
            placeholder="200"
          />
        ) : (
          <div className="rounded-xl border border-dashed border-pulse-line bg-white/60 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-pulse-muted">
              Seat capacity
            </p>
            <p className="mt-2 text-sm font-semibold text-pulse-ink">
              Manage capacity separately
            </p>
            <p className="mt-1 text-xs text-pulse-muted">
              Use the Add seats action to increase capacity.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-pulse-line pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="mr-2 animate-spin" size={16} />
              Saving...
            </>
          ) : (
            <>
              <Check className="mr-2" size={16} />
              {editing ? "Save changes" : "Create event"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [overviewEvents, setOverviewEvents] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("date");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [modal, setModal] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [seatCount, setSeatCount] = useState("");

  const loadEvents = useCallback(async (signal) => {
    setError("");
    setRefreshing(true);

    try {
      const [listResponse, overviewResponse] = await Promise.all([
        api.get("/events", {
          params: {
            search: search.trim() || undefined,
            category: category || undefined,
            page,
            limit: PAGE_SIZE,
            sort,
          },
          signal,
        }),
        api.get("/events", {
          params: { page: 1, limit: 100, sort: "date" },
          signal,
        }),
      ]);

      const listData = getPayload(listResponse);
      const overviewData = getPayload(overviewResponse);

      setEvents(listData.events || []);
      setPagination(
        listData.pagination || {
          page: 1,
          total: (listData.events || []).length,
          totalPages: 1,
        }
      );
      setOverviewEvents(overviewData.events || []);
    } catch (requestError) {
      if (requestError.code === "ERR_CANCELED") return;

      const message =
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to load events.";

      setError(message);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [search, category, page, sort]);

  useEffect(() => {
    const controller = new AbortController();
    const delay = search ? 350 : 0;

    const timer = setTimeout(() => {
      loadEvents(controller.signal);
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadEvents]);

  const stats = useMemo(() => {
    const totalEvents = pagination.total || overviewEvents.length;
    const totalSeats = overviewEvents.reduce(
      (sum, event) => sum + Number(event.totalSeats || 0),
      0
    );
    const availableSeats = overviewEvents.reduce(
      (sum, event) => sum + Number(event.availableSeats || 0),
      0
    );
    const archived = overviewEvents.filter((event) => event.isArchived).length;

    return {
      totalEvents,
      totalSeats,
      availableSeats,
      soldSeats: Math.max(0, totalSeats - availableSeats),
      archived,
    };
  }, [overviewEvents, pagination.total]);

  const openCreateModal = () => {
    setSelectedEvent(null);
    setModal("create");
  };

  const openEditModal = (event) => {
    setSelectedEvent(event);
    setModal("edit");
  };

  const openSeatsModal = (event) => {
    setSelectedEvent(event);
    setSeatCount("");
    setModal("seats");
  };

  const openDeleteModal = (event) => {
    setSelectedEvent(event);
    setModal("delete");
  };

  const closeModal = () => {
    if (submitting) return;
    setModal(null);
    setSelectedEvent(null);
  };

  const refreshAfterMutation = async () => {
    const controller = new AbortController();
    await loadEvents(controller.signal);
  };

  const handleCreateOrUpdate = async (payload) => {
    setSubmitting(true);

    try {
      if (modal === "create") {
        await api.post("/events", payload);
        toast.success("Event created successfully.");
      } else {
        await api.put(`/events/${selectedEvent._id}`, payload);
        toast.success("Event updated successfully.");
      }

      setModal(null);
      setSelectedEvent(null);
      await refreshAfterMutation();
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to save the event."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSeats = async (event) => {
    event.preventDefault();

    const seats = Number(seatCount);

    if (!Number.isInteger(seats) || seats < 1) {
      toast.error("Enter a whole number of seats greater than zero.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post(`/events/${selectedEvent._id}/add-seats`, { seats });
      toast.success(`${seats} seats added successfully.`);
      setModal(null);
      setSelectedEvent(null);
      await refreshAfterMutation();
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to add seats."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);

    try {
      const response = await api.delete(`/events/${selectedEvent._id}`);
      const result = getPayload(response);
      const action = result.action;

      if (action) {
        toast.success(
        response.data?.message ||
            result.message ||
            (action === "archived"
            ? "Event archived successfully."
            : "Event deleted successfully.")
        );
      } else {
        toast.success("Event operation completed.");
      }

      setModal(null);
      setSelectedEvent(null);
      await refreshAfterMutation();
    } catch (requestError) {
      toast.error(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to delete the event."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formInitialValues = useMemo(() => {
    if (!selectedEvent) return emptyForm;

    return {
      eventCode: selectedEvent.eventCode || "",
      title: selectedEvent.title || "",
      description: selectedEvent.description || "",
      category: selectedEvent.category || "other",
      venue: selectedEvent.venue || "",
      location: selectedEvent.location || "",
      startsAt: toLocalDateTime(selectedEvent.startsAt),
      endsAt: toLocalDateTime(selectedEvent.endsAt),
      price: String(selectedEvent.price ?? ""),
      totalSeats: String(selectedEvent.totalSeats ?? ""),
    };
  }, [selectedEvent]);

  if (loading) {
    return (
      <div className="grid min-h-[65vh] place-items-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-pulse-ink" size={30} />
          <p className="mt-4 text-sm text-pulse-muted">
            Preparing your event workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pulse-paper pb-20">
      <section className="relative overflow-hidden bg-pulse-ink text-white">
        <div className="absolute -right-24 -top-40 h-[28rem] w-[28rem] rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-24 h-[22rem] w-[22rem] rounded-full border border-white/10" />

        <div className="pulse-container relative py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">
                <span className="h-1.5 w-1.5 rounded-full bg-pulse-lime" />
                PULSE / CONTROL ROOM
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                Make things
                <br />
                <span className="text-pulse-lime">happen.</span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-white/55 sm:text-base">
                Your events, your audience, your operations. Everything in
                one place to keep the experience moving.
              </p>
            </div>

            <Button onClick={openCreateModal} className="shrink-0">
              <Plus size={17} className="mr-2" />
              Create an event
            </Button>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-3">
            <div className="border-t border-white/20 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                Events on PULSE
              </p>
              <p className="mt-2 font-display text-3xl font-bold">
                {stats.totalEvents}
              </p>
            </div>
            <div className="border-t border-white/20 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                Tickets allocated
              </p>
              <p className="mt-2 font-display text-3xl font-bold">
                {stats.totalSeats.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="border-t border-white/20 pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                Tickets available
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-pulse-lime">
                {stats.availableSeats.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="pulse-container pt-10 sm:pt-14">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total events"
            value={stats.totalEvents}
            detail="Events in your platform"
            icon={CalendarDays}
          />
          <StatCard
            label="Tickets sold"
            value={stats.soldSeats.toLocaleString("en-IN")}
            detail="Calculated from total minus available seats"
            icon={Ticket}
          />
          <StatCard
            label="Available seats"
            value={stats.availableSeats.toLocaleString("en-IN")}
            detail="Across the first 100 events loaded"
            icon={Users}
            dark
          />
          <StatCard
            label="Archived events"
            value={stats.archived}
            detail="Events no longer actively listed"
            icon={Activity}
          />
        </div>

        <section className="mt-14">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-muted">
                The full lineup
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-pulse-ink sm:text-4xl">
                Manage events<span className="text-pulse-violet">.</span>
              </h2>
              <p className="mt-2 text-sm text-pulse-muted">
                Edit details, manage capacity, or remove an event.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-pulse-muted">
              {refreshing && (
                <Loader2 size={14} className="animate-spin" />
              )}
              {pagination.total} events found
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-pulse-line bg-white p-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-pulse-muted"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by event name or code..."
                className="w-full rounded-xl bg-pulse-paper py-3 pl-11 pr-4 text-sm outline-none placeholder:text-stone-400 focus:ring-2 focus:ring-pulse-ink/5"
              />
            </div>

            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className="rounded-xl bg-pulse-paper px-4 py-3 text-sm capitalize text-pulse-ink outline-none"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="rounded-xl bg-pulse-paper px-4 py-3 text-sm text-pulse-ink outline-none"
            >
              <option value="date">Date: earliest</option>
              <option value="-date">Date: latest</option>
              <option value="price">Price: low to high</option>
              <option value="-price">Price: high to low</option>
            </select>
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
              <p className="font-semibold text-rose-800">
                Couldn't load the events
              </p>
              <p className="mt-2 text-sm text-rose-700">{error}</p>
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  setLoading(true);
                  const controller = new AbortController();
                  loadEvents(controller.signal);
                }}
              >
                Try again
              </Button>
            </div>
          ) : events.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-pulse-line bg-white px-6 py-16 text-center">
              <CalendarDays className="mx-auto text-pulse-muted" size={30} />
              <h3 className="mt-4 font-display text-xl font-bold text-pulse-ink">
                No events found
              </h3>
              <p className="mt-2 text-sm text-pulse-muted">
                Try another search or create your first event.
              </p>
              <Button className="mt-5" onClick={openCreateModal}>
                <Plus size={16} className="mr-2" />
                Create event
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-6 space-y-3">
                {events.map((event, index) => {
                  const status = getEventStatus(event);
                  const sold = Math.max(
                    0,
                    Number(event.totalSeats || 0) -
                      Number(event.availableSeats || 0)
                  );
                  const percentage =
                    Number(event.totalSeats) > 0
                      ? Math.min(
                          100,
                          (sold / Number(event.totalSeats)) * 100
                        )
                      : 0;

                  return (
                    <article
                      key={event._id}
                      className="group overflow-hidden rounded-2xl border border-pulse-line bg-white transition hover:border-pulse-ink/30 hover:shadow-lg hover:shadow-pulse-ink/5"
                    >
                      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                        <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-pulse-paper sm:h-24 sm:w-32">
                          <img
                            src={getEventImage(event.category)}
                            alt={event.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-2 top-2 rounded-full bg-pulse-ink/80 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                            {String(index + 1 + (page - 1) * PAGE_SIZE).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-pulse-violet">
                              {event.category}
                            </span>
                            <span className="text-pulse-line">/</span>
                            <span className="text-[10px] font-medium text-pulse-muted">
                              {event.eventCode}
                            </span>
                            <StatusPill status={status} />
                          </div>

                          <h3 className="mt-2 truncate font-display text-lg font-bold text-pulse-ink sm:text-xl">
                            {event.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-pulse-muted">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays size={13} />
                              {formatDate(event.startsAt)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={13} />
                              {event.venue}, {event.location}
                            </span>
                          </div>

                          <div className="mt-4 flex max-w-sm items-center gap-3">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-pulse-paper">
                              <div
                                className="h-full rounded-full bg-pulse-ink"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="whitespace-nowrap text-[10px] font-semibold text-pulse-muted">
                              {sold}/{event.totalSeats} sold
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-pulse-line pt-4 sm:w-44 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                          <div className="sm:text-right">
                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-pulse-muted">
                              Ticket price
                            </p>
                            <p className="mt-1 font-display text-xl font-bold text-pulse-ink">
                              {formatCurrency(event.price)}
                            </p>
                            <p className="mt-1 text-[10px] text-pulse-muted">
                              {Number(event.availableSeats || 0).toLocaleString("en-IN")} seats left
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(event)}
                              title="Edit event"
                              className="grid h-9 w-9 place-items-center rounded-lg text-pulse-muted transition hover:bg-pulse-paper hover:text-pulse-ink"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openSeatsModal(event)}
                              title="Add seats"
                              className="grid h-9 w-9 place-items-center rounded-lg text-pulse-muted transition hover:bg-lime-100 hover:text-lime-800"
                            >
                              <Users size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(event)}
                              title="Delete event"
                              className="grid h-9 w-9 place-items-center rounded-lg text-pulse-muted transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-pulse-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-pulse-muted">
                  Showing page {pagination.page || page} of {pagination.totalPages || 1}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || refreshing}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="grid h-10 w-10 place-items-center rounded-full border border-pulse-line bg-white text-pulse-ink transition hover:bg-pulse-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <span className="min-w-10 text-center text-sm font-bold text-pulse-ink">
                    {page}
                  </span>

                  <button
                    type="button"
                    disabled={page >= (pagination.totalPages || 1) || refreshing}
                    onClick={() => setPage((current) => current + 1)}
                    className="grid h-10 w-10 place-items-center rounded-full border border-pulse-line bg-white text-pulse-ink transition hover:bg-pulse-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <section className="mt-14 overflow-hidden rounded-3xl bg-[#E9E5DC] p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-muted">
                Capacity snapshot
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-pulse-ink">
                Every seat tells a story.
              </h3>
              <p className="mt-2 text-sm text-pulse-muted">
                {stats.soldSeats.toLocaleString("en-IN")} seats sold out of{" "}
                {stats.totalSeats.toLocaleString("en-IN")} allocated.
              </p>
            </div>

            <div className="w-full max-w-xs">
              <div className="mb-2 flex justify-between text-xs font-semibold text-pulse-ink">
                <span>Overall occupancy</span>
                <span>
                  {stats.totalSeats
                    ? Math.round((stats.soldSeats / stats.totalSeats) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/70">
                <div
                  className="h-full rounded-full bg-pulse-ink transition-all"
                  style={{
                    width: `${
                      stats.totalSeats
                        ? Math.min(100, (stats.soldSeats / stats.totalSeats) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {modal === "create" && (
        <Modal
          title="Create an event"
          subtitle="Put something worth showing up for on the calendar."
          onClose={closeModal}
          wide
        >
          <EventForm
            initialValues={emptyForm}
            editing={false}
            onSubmit={handleCreateOrUpdate}
            submitting={submitting}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal === "edit" && selectedEvent && (
        <Modal
          title="Edit event"
          subtitle="Update the event details. Seat capacity is managed separately."
          onClose={closeModal}
          wide
        >
          <EventForm
            initialValues={formInitialValues}
            editing
            onSubmit={handleCreateOrUpdate}
            submitting={submitting}
            onCancel={closeModal}
          />
        </Modal>
      )}

      {modal === "seats" && selectedEvent && (
        <Modal
          title="Add more seats"
          subtitle={`Increase capacity for ${selectedEvent.title}.`}
          onClose={closeModal}
        >
          <div className="mb-6 rounded-2xl bg-pulse-ink p-5 text-white">
            <p className="text-xs text-white/55">Current availability</p>
            <div className="mt-2 flex items-end justify-between">
              <p className="font-display text-3xl font-bold">
                {Number(selectedEvent.availableSeats || 0).toLocaleString("en-IN")}
              </p>
              <p className="pb-1 text-xs text-white/55">
                of {Number(selectedEvent.totalSeats || 0).toLocaleString("en-IN")} seats
              </p>
            </div>
          </div>

          <form onSubmit={handleAddSeats} className="space-y-5">
            <Field
              label="Number of additional seats"
              name="seats"
              type="number"
              min="1"
              step="1"
              value={seatCount}
              onChange={(event) => setSeatCount(event.target.value)}
              placeholder="e.g. 50"
            />
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="mr-2 animate-spin" size={16} />
                ) : (
                  <Plus className="mr-2" size={16} />
                )}
                Add seats
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "delete" && selectedEvent && (
        <Modal
          title="Remove this event?"
          subtitle="This action will be handled according to the event's booking state."
          onClose={closeModal}
        >
          <div className="rounded-2xl border border-pulse-line bg-white p-4">
            <p className="font-display text-lg font-bold text-pulse-ink">
              {selectedEvent.title}
            </p>
            <p className="mt-1 text-xs text-pulse-muted">
              {selectedEvent.eventCode} · {selectedEvent.location}
            </p>
          </div>

          <p className="mt-5 text-sm leading-6 text-pulse-muted">
            The backend may archive an event instead of permanently deleting
            it, depending on its booking state. The returned result will
            determine the confirmation message.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={closeModal}>
              Keep event
            </Button>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="!bg-rose-600 hover:!bg-rose-700"
            >
              {submitting ? (
                <Loader2 className="mr-2 animate-spin" size={16} />
              ) : (
                <Trash2 className="mr-2" size={16} />
              )}
              Confirm
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
