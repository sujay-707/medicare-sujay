
const variants = {
  success: "bg-green-50 text-green-700 ring-green-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  info: "bg-blue-50 text-blue-700 ring-blue-600/20",
  neutral: "bg-slate-100 text-slate-600 ring-slate-500/20",
  primary: "bg-primary-50 text-primary-700 ring-primary-600/20",
};

const statusVariants = {
  CONFIRMED: "success",
  COMPLETED: "info",
  CANCELLED: "danger",
  NO_SHOW: "warning",
  PENDING: "warning",
  DELIVERED: "success",
  BOOKED: "info",
  SAMPLE_COLLECTED: "warning",
  REPORT_READY: "success",
};

function Badge({
  children,
  variant,
  className = "",
}) {
  const status = String(children).toUpperCase();

  const selectedVariant =
    variant || statusVariants[status] || "neutral";

  const formattedLabel = String(children)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <span
      className={`
        inline-flex items-center
        rounded-full px-2.5 py-1
        text-xs font-semibold
        ring-1 ring-inset
        ${variants[selectedVariant] || variants.neutral}
        ${className}
      `}
    >
      {formattedLabel}
    </span>
  );
}

export default Badge;
