
import { useEffect } from "react";
import { X } from "lucide-react";

function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center
        justify-center bg-slate-950/50 p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="medicare-modal-title"
        className={`
          max-h-[90vh] w-full overflow-y-auto
          rounded-2xl bg-white shadow-2xl
          ${widths[size] || widths.md}
        `}
      >
        {(title || description || onClose) && (
          <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
            <div>
              {title && (
                <h2
                  id="medicare-modal-title"
                  className="text-lg font-semibold text-heading"
                >
                  {title}
                </h2>
              )}

              {description && (
                <p className="mt-1 text-sm text-muted">
                  {description}
                </p>
              )}
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="
                  rounded-lg p-1.5 text-slate-500
                  hover:bg-slate-100 hover:text-slate-800
                "
              >
                <X size={20} />
              </button>
            )}
          </header>
        )}

        <div className="p-5">
          {children}
        </div>
      </section>
    </div>
  );
}

export default Modal;
