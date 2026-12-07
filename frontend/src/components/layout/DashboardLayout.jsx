
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function DashboardLayout({
  children,
  user,
  role,
  title,
  subtitle,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // Resolve the authenticated user from props or localStorage
  const currentUser = useMemo(() => {
    if (user) return user;

    try {
      return JSON.parse(
        localStorage.getItem("medicare_user") || "null"
      );
    } catch {
      return null;
    }
  }, [user]);

  const currentRole =
    role || currentUser?.role || "";

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("medicare_token");
    localStorage.removeItem("medicare_user");

    setSidebarOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        role={currentRole}
        user={currentUser}
        open={sidebarOpen}
        onClose={handleCloseSidebar}
        onLogout={handleLogout}
      />

      <div className="min-h-screen lg:pl-64">
        <Topbar
          user={currentUser}
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="min-h-[calc(100vh-5rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
