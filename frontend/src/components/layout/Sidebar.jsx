
import {
  Activity,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Pill,
  Stethoscope,
  Users,
  X,
  FlaskConical,
  Clock,
  Package,
  AlertTriangle,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation = {
  ADMIN: [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Doctors", path: "/admin/doctors", icon: Stethoscope },
    { label: "Patients", path: "/admin/patients", icon: Users },
    { label: "Appointments", path: "/admin/appointments", icon: CalendarDays },
    { label: "Pharmacy", path: "/admin/pharmacy", icon: Pill },
    { label: "Lab Tests", path: "/admin/lab-tests", icon: FlaskConical },
    { label: "Reports", path: "/admin/reports", icon: FileText },
  ],

  DOCTOR: [
    { label: "Dashboard", path: "/doctor/dashboard", icon: LayoutDashboard },
    { label: "Appointments", path: "/doctor/appointments", icon: CalendarDays },
    { label: "My Patients", path: "/doctor/patients", icon: Users },
    { label: "Prescriptions", path: "/doctor/prescriptions", icon: FileText },
    { label: "Lab Requests", path: "/doctor/lab-requests", icon: FlaskConical },
    { label: "My Schedule", path: "/doctor/schedule", icon: Clock },
  ],

  PATIENT: [
    { label: "Dashboard", path: "/patient/dashboard", icon: LayoutDashboard },
    { label: "Book Appointment", path: "/patient/book-appointment", icon: Stethoscope },
    { label: "My Appointments", path: "/patient/appointments", icon: CalendarDays },
    { label: "Prescriptions", path: "/patient/prescriptions", icon: FileText },
    { label: "Lab Reports", path: "/patient/lab-reports", icon: FlaskConical },
    { label: "Pharmacy", path: "/patient/pharmacy", icon: Pill },
    { label: "Order History", path: "/patient/orders", icon: ClipboardList },
  ],

  PHARMACIST: [
    { label: "Dashboard", path: "/pharmacist/dashboard", icon: LayoutDashboard },
    { label: "Inventory", path: "/pharmacist/inventory", icon: Package },
    { label: "Orders", path: "/pharmacist/orders", icon: ClipboardList },
    { label: "Prescriptions", path: "/pharmacist/prescriptions", icon: FileText },
    { label: "Dispensing", path: "/pharmacist/dispensing", icon: Pill },
    { label: "Stock Alerts", path: "/pharmacist/stock-alerts", icon: AlertTriangle },
    { label: "Lab Management", path: "/pharmacist/lab-management", icon: FlaskConical },
  ],
};

const roleLabels = {
  ADMIN: "Administrator",
  DOCTOR: "Doctor",
  PATIENT: "Patient",
  PHARMACIST: "Pharmacist",
};

function Sidebar({
  role = "PATIENT",
  user,
  open = true,
  onClose,
  onLogout,
}) {
  const normalizedRole = (role || user?.role || "PATIENT").toUpperCase();
  const menuItems = navigation[normalizedRole] || navigation.PATIENT;

  const displayName = user?.name || roleLabels[normalizedRole] || "User";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64
          flex-col border-r border-slate-200 bg-white
          transition-transform duration-300
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Activity size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-heading">
                MediCare
              </h1>
              <p className="text-[11px] font-medium text-muted">
                Smart Healthcare
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.label === "Dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary-50 text-primary-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-heading"
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
              {initials || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-heading">
                {displayName}
              </p>
              <p className="text-xs text-muted">
                {roleLabels[normalizedRole] || "User"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
