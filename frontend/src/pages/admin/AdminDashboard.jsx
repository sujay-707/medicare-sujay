
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Stethoscope,
  CalendarDays,
  IndianRupee,
  Pill,
  FlaskConical,
  Activity,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Table from "../../components/ui/Table";

const appointmentColors = {
  COMPLETED: "#16a34a",
  CONFIRMED: "#2563eb",
  PENDING: "#d97706",
  CANCELLED: "#dc2626",
  NO_SHOW: "#64748b",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "—";

  return String(time);
};

const getStatusVariant = (status) => {
  const variants = {
    CONFIRMED: "success",
    COMPLETED: "info",
    PENDING: "warning",
    CANCELLED: "danger",
    NO_SHOW: "danger",
  };

  return variants[status] || "default";
};

const appointmentColumns = [
  {
    key: "id",
    header: "Appointment ID",
    cellClassName: "font-medium text-primary-700",
  },
  {
    key: "patient",
    header: "Patient",
  },
  {
    key: "doctor",
    header: "Doctor",
  },
  {
    key: "department",
    header: "Department",
  },
  {
    key: "date",
    header: "Date & Time",
    render: (_, row) => (
      <div>
        <p className="font-medium">{row.date}</p>
        <p className="mt-1 text-xs text-muted">{row.time}</p>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (value) => (
      <Badge variant={getStatusVariant(value)}>
        {value || "UNKNOWN"}
      </Badge>
    ),
  },
];

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to load dashboard"
        );
      }

      setDashboard(response.data.data);
    } catch (err) {
      console.error("Admin dashboard error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const overview = dashboard?.overview || {};
  const charts = dashboard?.charts || {};

  const appointmentData = (charts.appointments || []).map((item) => ({
    name: item.status,
    value: item.count,
  }));

  const recentAppointments = (
    dashboard?.recentAppointments || []
  ).map((appointment) => ({
    id: appointment.id,
    patient: appointment.patient?.user?.name || "—",
    doctor: appointment.doctor?.user?.name || "—",
    department: appointment.doctor?.specialization || "—",
    date: formatDate(appointment.appointmentDate),
    time: formatTime(appointment.slotTime),
    status: appointment.status,
  }));

  const stats = [
    {
      title: "Total Patients",
      value: overview.totalPatients ?? 0,
      subtitle: "Active patient accounts",
      icon: Users,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Total Doctors",
      value: overview.totalDoctors ?? 0,
      subtitle: "Active doctor accounts",
      icon: Stethoscope,
      iconColor: "text-primary-600",
      iconBackground: "bg-primary-50",
    },
    {
      title: "Total Appointments",
      value: overview.totalAppointments ?? 0,
      subtitle: "All recorded appointments",
      icon: CalendarDays,
      iconColor: "text-purple-600",
      iconBackground: "bg-purple-50",
    },
    {
      title: "Delivered Revenue",
      value: formatCurrency(overview.deliveredRevenue),
      subtitle: "Revenue from delivered orders",
      icon: IndianRupee,
      iconColor: "text-orange-600",
      iconBackground: "bg-orange-50",
    },
  ];

  const quickStats = [
    {
      title: "Pharmacy Orders",
      value: overview.totalOrders ?? 0,
      description: "Total recorded orders",
      icon: Pill,
      iconColor: "text-purple-600",
      iconBackground: "bg-purple-50",
    },
    {
      title: "Lab Bookings",
      value: overview.totalLabBookings ?? 0,
      description: "Total recorded lab bookings",
      icon: FlaskConical,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Low Stock Medicines",
      value: dashboard?.lowStockMedicines?.length ?? 0,
      description: "Medicines at or below reorder level",
      icon: Activity,
      iconColor: "text-orange-600",
      iconBackground: "bg-orange-50",
    },
  ];

  return (
    <DashboardLayout
      role="ADMIN"
      title="Admin Dashboard"
      subtitle="Hospital overview and performance"
    >
      <PageContainer>
        <PageHeader
          title="Dashboard Overview"
          description="Live overview of your hospital operations."
        />

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchDashboard}
              className="mt-2 text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="mt-8 flex min-h-64 items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-primary-600"
              />
              <p className="mt-3 text-sm text-muted">
                Loading hospital dashboard...
              </p>
            </div>
          </div>
        ) : dashboard ? (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {quickStats.map((item) => {
                const Icon = item.icon;

                return (
                  <Card key={item.title} className="flex items-center gap-4">
                    <div
                      className={`rounded-xl p-3 ${item.iconBackground} ${item.iconColor}`}
                    >
                      <Icon size={23} />
                    </div>

                    <div>
                      <p className="text-sm text-muted">
                        {item.title}
                      </p>
                      <h3 className="mt-1 text-2xl font-bold text-heading">
                        {item.value}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {item.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
              <Card
                title="Appointment Status"
                description="Distribution of appointments by status"
                className="xl:col-span-1"
              >
                {appointmentData.length > 0 ? (
                  <>
                    <div className="h-60">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={appointmentData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={58}
                            outerRadius={85}
                            paddingAngle={3}
                          >
                            {appointmentData.map((item) => (
                              <Cell
                                key={item.name}
                                fill={
                                  appointmentColors[item.name] || "#94a3b8"
                                }
                              />
                            ))}
                          </Pie>

                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-3">
                      {appointmentData.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor:
                                  appointmentColors[item.name] || "#94a3b8",
                              }}
                            />
                            <span className="text-slate-600">
                              {item.name.replaceAll("_", " ")}
                            </span>
                          </div>

                          <span className="font-semibold text-heading">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="py-16 text-center text-sm text-muted">
                    No appointment statistics available.
                  </p>
                )}
              </Card>

              <Card
                title="Low Stock Medicines"
                description="Medicines requiring stock attention"
                className="xl:col-span-2"
              >
                {dashboard.lowStockMedicines?.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-muted">
                          <th className="py-3 pr-4 font-medium">
                            Medicine
                          </th>
                          <th className="py-3 pr-4 font-medium">
                            Category
                          </th>
                          <th className="py-3 pr-4 font-medium">
                            Available Stock
                          </th>
                          <th className="py-3 font-medium">
                            Reorder Level
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {dashboard.lowStockMedicines.map((medicine) => (
                          <tr
                            key={medicine.id}
                            className="border-b border-slate-50 last:border-0"
                          >
                            <td className="py-3 pr-4 font-medium text-heading">
                              {medicine.name}
                            </td>
                            <td className="py-3 pr-4 text-slate-600">
                              {medicine.category || "—"}
                            </td>
                            <td className="py-3 pr-4">
                              <Badge variant="warning">
                                {medicine.stock}
                              </Badge>
                            </td>
                            <td className="py-3 text-slate-600">
                              {medicine.reorderLevel}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="py-12 text-center text-sm text-muted">
                    No low-stock medicines found.
                  </p>
                )}
              </Card>
            </div>

            <Card
              title="Recent Appointments"
              description="Latest five appointments across the hospital"
              className="mt-6"
            >
              <Table
                columns={appointmentColumns}
                data={recentAppointments}
                getRowKey={(row) => row.id}
                emptyMessage="No appointments available."
              />
            </Card>
          </>
        ) : null}

        <div className="mt-8 flex items-center justify-center gap-2 pb-4 text-xs text-muted">
          <Activity size={14} />
          MediCare Hospital Management System
        </div>
      </PageContainer>
    </DashboardLayout>
  );
}

export default AdminDashboard;
