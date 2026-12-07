
function PageHeader({
  title,
  description,
  action,
  breadcrumbs,
  className = "",
}) {
  return (
    <div
      className={`
        mb-6 flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between
        ${className}
      `}
    >
      <div className="min-w-0">
        {breadcrumbs?.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500"
          >
            {breadcrumbs.map((crumb, index) => (
              <span
                key={`${crumb.label}-${index}`}
                className="flex items-center gap-2"
              >
                {index > 0 && (
                  <span aria-hidden="true">/</span>
                )}

                {crumb.href ? (
                  <a
                    href={crumb.href}
                    className="hover:text-primary-700"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  <span
                    className={
                      index === breadcrumbs.length - 1
                        ? "font-medium text-slate-700"
                        : ""
                    }
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}

        <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          {title}
        </h1>

        {description && (
          <p className="mt-1.5 text-sm text-muted">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 items-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
