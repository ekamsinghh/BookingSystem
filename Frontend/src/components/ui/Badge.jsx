
import { cn } from "../../lib/utils";

const variants = {
  violet: "bg-pulse-500/15 text-pulse-300 border-pulse-400/20",
  lime: "bg-pulse-accent/10 text-pulse-accent border-pulse-accent/20",
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  danger: "bg-red-500/10 text-red-400 border-red-500/20",
  neutral: "bg-white/[0.07] text-white/70 border-white/10",
};

export default function Badge({
  children,
  variant = "violet",
  dot = false,
  className = "",
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide",
        variants[variant],
        className
      )}
    >
      {dot && (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}
