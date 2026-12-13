
import { cn } from "../../lib/utils";

export default function Card({
  children,
  className = "",
  hover = false,
  ...props
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-pulse-900/70",
        hover &&
          "transition-all duration-300 hover:-translate-y-1 hover:border-pulse-400/30 hover:shadow-glow",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
