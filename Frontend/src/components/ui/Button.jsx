
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

const variants = {
  primary:
    "bg-pulse-500 text-white shadow-lg shadow-pulse-500/20 hover:bg-pulse-400 hover:shadow-pulse-500/30",
  secondary:
    "bg-pulse-accent text-pulse-950 hover:bg-lime-300",
  outline:
    "border border-white/15 bg-white/[0.03] text-white hover:border-pulse-400/50 hover:bg-white/[0.08]",
  ghost:
    "bg-transparent text-white/70 hover:bg-white/[0.06] hover:text-white",
  danger:
    "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20",
};

const sizes = {
  sm: "px-3 py-2 text-xs rounded-lg",
  md: "px-5 py-3 text-sm rounded-xl",
  lg: "px-7 py-3.5 text-sm rounded-xl",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
