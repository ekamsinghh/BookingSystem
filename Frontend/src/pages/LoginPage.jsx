
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/Loader";
import Logo from "../components/common/Logo";

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader /></div>;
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

    if (!form.email.trim() || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Welcome back to PULSE!");

      const destination = location.state?.from?.pathname || "/events";
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to sign in. Please try again."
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
            src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=90"
            alt="A live event filled with energy and lights"
            className="absolute inset-0 h-full w-full object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />

          <div className="relative z-10 flex min-h-screen flex-col justify-between p-12 text-white xl:p-16">
            <Logo dark />

            <div className="max-w-xl pb-10">
              <span className="mb-5 inline-block rounded-full bg-pulse-lime px-3 py-2 text-[10px] font-black uppercase tracking-widest text-pulse-ink">
                The world is happening
              </span>
              <h1 className="display-font text-6xl font-bold leading-[0.95] tracking-[-0.06em] xl:text-7xl">
                Your next
                <br />
                story starts
                <br />
                <span className="text-pulse-lime">here.</span>
              </h1>
              <p className="mt-6 max-w-sm text-base leading-7 text-white/65">
                The people, places and experiences worth showing up for.
                Find them on PULSE.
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

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-pulse-violet">
              Your next experience awaits
            </p>
            <h2 className="display-font mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
              Welcome back<span className="text-pulse-violet">.</span>
            </h2>
            <p className="mt-3 text-sm leading-6 text-pulse-muted">
              Sign in to pick up where the good stuff begins.
            </p>

            <form onSubmit={handleSubmit} className="mt-10 space-y-5">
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
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="password" className="text-xs font-bold text-pulse-ink">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-pulse-muted" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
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

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-pulse-ink px-6 py-4 text-sm font-bold text-white transition-all hover:bg-pulse-violet disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Signing you in..." : "Sign in"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-pulse-muted">
              New to PULSE?{" "}
              <Link to="/register" className="font-bold text-pulse-ink underline decoration-pulse-lime decoration-2 underline-offset-4 hover:text-pulse-violet">
                Create an account
              </Link>
            </p>
          </div>

          <p className="pb-3 text-center text-[10px] text-pulse-muted">
            By continuing, you agree to use PULSE responsibly.
          </p>
        </section>
      </div>
    </main>
  );
}
