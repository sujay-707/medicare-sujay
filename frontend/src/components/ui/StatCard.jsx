
import Card from "./Card";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "text-primary-600",
  iconBackground = "bg-primary-50",
  trend,
}) {
  return (
    <Card className="h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-heading">
            {value ?? "—"}
          </h3>

          {subtitle && (
            <p className="mt-2 text-xs text-muted">
              {subtitle}
            </p>
          )}

          {trend && (
            <p className="mt-2 text-xs font-semibold text-primary-700">
              {trend}
            </p>
          )}
        </div>

        {Icon && (
          <div
            className={`
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-xl
              ${iconBackground}
              ${iconColor}
            `}
          >
            <Icon size={21} />
          </div>
        )}
      </div>
    </Card>
  );
}

export default StatCard;
