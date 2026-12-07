
import {
  LayoutDashboard,
  CalendarDays,
  Pill,
  UserRound,
  Stethoscope,
  ClipboardList,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const mobileMenus = {
  ADMIN: [
    { label: "Home", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Doctors", path: "/admin/doctors", icon: Stethoscope },
    { label: "Appointments", path: "/admin/appointments", icon: CalendarDays },
    { label: "Pharmacy", path: "/admin/pharmacy", icon: Pill },
  ],

  DOCTOR: [
    { label: "Home", path: "/doctor/dashboard", icon: LayoutDashboard },
    { label: "Appointments", path: "/doctor/appointments", icon: CalendarDays },
    { label: "Patients", path: "/doctor/patients", icon: UserRound },
    { label: "Prescriptions", path: "/doctor/prescriptions", icon: ClipboardList },
  ],

  PATIENT: [
    { label: "Home", path: "/patient/dashboard", icon: LayoutDashboard },
    { label: "Doctors", path: "/patient/doctors", icon: Stethoscope },
    { label: "Appointments", path: "/patient/appointments", icon: CalendarDays },
    { label: "Pharmacy", path: "/patient/pharmacy", icon: Pill },
  ],

  PHARMACIST: [
    { label: "Home", path: "/pharmacist/dashboard", icon: LayoutDashboard },
    { label: "Medicines", path: "/pharmacist/medicines", icon: Pill },
    { label: "Orders", path: "/pharmacist/orders", icon: ClipboardList },
    { label: "Inventory", path: "/pharmacist/inventory", icon: UserRound },
  ],
};

function MobileNavigation({ role = "PATIENT" }) {
  const normalizedRole = role.toUpperCase();
  const menuItems = mobileMenus[normalizedRole] || mobileMenus.PATIENT;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.label === "Home"}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium transition ${
                  isActive
                    ? "text-primary-700"
                    : "text-slate-500 hover:text-slate-800"
                }`
              }
            >
              <Icon size={20} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileNavigation;
