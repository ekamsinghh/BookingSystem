
export default function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "left",
  action,
}) {
  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${
        align === "center" ? "text-center sm:flex-col sm:items-center" : ""
      }`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-pulse-400">
            {eyebrow}
          </p>
        )}

        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {title}{" "}
          {highlight && (
            <span className="pulse-gradient-text">{highlight}</span>
          )}
        </h2>

        {description && (
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/50">
            {description}
          </p>
        )}
      </div>

      {action && <div>{action}</div>}
    </div>
  );
}
