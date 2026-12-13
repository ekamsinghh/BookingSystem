
import { LoaderCircle } from "lucide-react";

export default function Loader({
  size = "md",
  text = "Loading...",
  fullScreen = false,
}) {
  const sizes = {
    sm: 18,
    md: 28,
    lg: 40,
  };

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen bg-pulse-950" : "py-10"
      }`}
    >
      <LoaderCircle
        size={sizes[size] || sizes.md}
        className="animate-spin text-pulse-400"
      />
      {text && <p className="text-sm text-white/50">{text}</p>}
    </div>
  );
}
