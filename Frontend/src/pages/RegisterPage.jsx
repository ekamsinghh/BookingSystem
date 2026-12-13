
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/Loader";
import Logo from "../components/common/Logo";

export default function RegisterPage() {
  const { register, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  function handleChange(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      toast.error("Your passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);

      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Your PULSE account is ready!");
      navigate("/events", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-pulse-paper">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-pulse-ink lg:block">
          <img
            src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1400&q=90"
            alt="People enjoying a live event"
            className="absolute inset-0 h-full w-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />

          <div className="relative z-10 flex min-h-screen flex-col justify-between p-12 text-white xl:p-16">
            <Logo dark />

            <div className="max-w-xl pb-10">
              <span className="mb-5 inline-block rounded-full bg-pulse-lime px-3 py-2 text-[10px] font-black uppercase tracking-widest text-pulse-ink">
                Life happens out there
              </span>
              <h1 className="display-font text-6xl font-bold leading-[0.95] tracking-[-0.06em] xl:text-7xl">
                More than
                <br />
                just plans.
                <br />
                <span className="text-pulse-lime">Moments.</span>
              </h1>
              <p className="mt-6 max-w-sm text-base leading-7 text-white/65">
                Find your people. Discover your scene. Make memories that
                stay with you.
              </p>
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
              PULSE — Find your frequency
            </p>
          </div>
        </section>

        <section className="flex min-h-screen flex-col px-6 py-7 sm:px-12 lg:px-16">
          <div className="flex items-center justify-between lg:justify-end">
            <div className="lg:hidden">
              <Logo />
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 text-xs font-semibold text-pulse-muted transition-colors hover:text-pulse-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to events
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-violet">
              Get in on the good stuff
            </p>
            <h2 className="display-font mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
              Join the
              <br />
              experience<span className="text-pulse-violet">.</span>
            </h2>
            <p className="mt-3 text-sm leading-6 text-pulse-muted">
              Create your account and find something worth showing up for.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label htmlFor="name" className="mb-2 block text-xs font-bold text-pulse-ink">
                  Full name
                </label>
                <div className="relative">
                  <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-pulse-muted" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-pulse-line bg-pulse-white py-4 pl-11 pr-4 text-sm outline-none transition focus:border-pulse-violet"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-xs font-bold text-pulse-ink">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-pulse-muted" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-pulse-line bg-pulse-white py-4 pl-11 pr-4 text-sm outline-none transition focus:border-pulse-violet"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-bold text-pulse-ink">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-pulse-muted" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-pulse-line bg-pulse-white py-4 pl-11 pr-12 text-sm outline-none transition focus:border-pulse-violet"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-pulse-muted hover:text-pulse-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-xs font-bold text-pulse-ink">
                  Confirm password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter your password again"
                  className="w-full rounded-xl border border-pulse-line bg-pulse-white px-4 py-4 text-sm outline-none transition focus:border-pulse-violet"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition-all hover:bg-pulse-violet disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating your account..." : "Create account"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-pulse-muted">
              Already have an account?{" "}
              <Link to="/login" className="font-bold text-pulse-ink underline decoration-pulse-lime decoration-2 underline-offset-4 hover:text-pulse-violet">
                Sign in
              </Link>
            </p>
          </div>

          <p className="pb-3 text-center text-[10px] text-pulse-muted">
            Your next experience is closer than you think.
          </p>
        </section>
      </div>
    </main>
  );
}
