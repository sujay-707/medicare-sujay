
function Card({
  children,
  title,
  description,
  action,
  className = "",
  contentClassName = "",
}) {
  return (
    <section
      className={`
        dashboard-card overflow-hidden
        ${className}
      `}
    >
      {(title || description || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            {title && (
              <h2 className="text-base font-semibold text-heading">
                {title}
              </h2>
            )}

            {description && (
              <p className="mt-1 text-sm text-muted">
                {description}
              </p>
            )}
          </div>

          {action && (
            <div className="shrink-0">
              {action}
            </div>
          )}
        </div>
      )}

      <div className={contentClassName || "p-5"}>
        {children}
      </div>
    </section>
  );
}

export default Card;
