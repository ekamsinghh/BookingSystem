
import { cn } from "../../lib/utils";

export default function Input({
  label,
  error,
  hint,
  className = "",
  id,
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-white/80"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        className={cn(
          "pulse-input",
          error && "border-red-400/70 focus:border-red-400 focus:ring-red-400/20",
          className
        )}
        {...props}
      />

      {error && <p className="text-xs text-red-400">{error}</p>}
      {!error && hint && (
        <p className="text-xs text-white/40">{hint}</p>
      )}
    </div>
  );
}
