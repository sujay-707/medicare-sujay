
import { Inbox } from "lucide-react";
import Button from "./Button";

function EmptyState({
  title = "Nothing here yet",
  description = "There is no data to display right now.",
  icon: Icon = Inbox,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-600">
        <Icon size={26} />
      </div>

      <h3 className="text-base font-semibold text-heading">
        {title}
      </h3>

      <p className="mt-1.5 max-w-sm text-sm text-muted">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
