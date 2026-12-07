
import {
  Bell,
  Menu,
  ChevronRight,
  UserRound,
} from "lucide-react";
import { useLocation, Link } from "react-router-dom";

function Topbar({
  user,
  onMenuClick,
  title,
  subtitle,
}) {
  const location = useLocation();

  const displayName = user?.name || "User";
  const role = user?.role || "PATIENT";

  const pageName =
    title ||
    location.pathname
      .split("/")
      .filter(Boolean)
      .at(-1)
      ?.replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase()) ||
    "Dashboard";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <div className="mb-1 hidden items-center gap-1.5 text-xs text-muted sm:flex">
            <Link
              to="/"
              className="hover:text-primary-600"
            >
              MediCare
            </Link>

            <ChevronRight size={13} />

            <span className="font-medium text-primary-700">
              {pageName}
            </span>
          </div>

          <h2 className="truncate text-lg font-bold text-heading sm:text-xl">
            {pageName}
          </h2>

          {subtitle && (
            <p className="hidden text-xs text-muted sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </button>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-primary-700">
            <UserRound size={19} />
          </div>

          <div className="hidden sm:block">
            <p className="max-w-36 truncate text-sm font-semibold text-heading">
              {displayName}
            </p>

            <p className="text-xs capitalize text-muted">
              {role.toLowerCase()}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
