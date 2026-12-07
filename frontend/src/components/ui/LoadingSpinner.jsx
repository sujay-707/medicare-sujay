
import { LoaderCircle } from "lucide-react";

function LoadingSpinner({
  size = "md",
  label = "Loading...",
  fullScreen = false,
}) {
  const dimensions = {
    sm: 16,
    md: 24,
    lg: 36,
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        flex items-center justify-center gap-2
        text-sm text-muted
        ${fullScreen ? "min-h-screen" : "py-8"}
      `}
    >
      <LoaderCircle
        size={dimensions[size] || dimensions.md}
        className="animate-spin text-primary-600"
      />

      <span>{label}</span>
    </div>
  );
}

export default LoadingSpinner;
